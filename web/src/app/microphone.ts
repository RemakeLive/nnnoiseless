import { onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import workletSource from '../denoise-worklet.ts?raw';
import workletGlue from '../pkg-worklet/nnnoiseless.js?raw';
import workletWasmUrl from '../pkg-worklet/nnnoiseless_bg.wasm?url';
import { enhancerWorker, modelBytes } from './models';
import type { Settings } from './types';

const RNNOISE_SAMPLE_RATE = 48_000;

// Some browsers expose a smaller global inside AudioWorkletGlobalScope and do
// not provide TextDecoder there. wasm-bindgen's no-modules glue uses it while
// the worklet module is being evaluated, so provide a small UTF-8 fallback
// before concatenating that glue with the processor source.
const WORKLET_TEXT_DECODER = `
const TextDecoder = globalThis.TextDecoder || class TextDecoder {
  decode(input = new Uint8Array()) {
    let text = '';
    for (let i = 0; i < input.length;) {
      const first = input[i++];
      let codePoint;
      let length;

      if (first < 0x80) {
        codePoint = first;
      } else if ((first & 0xe0) === 0xc0) {
        codePoint = first & 0x1f;
        length = 1;
      } else if ((first & 0xf0) === 0xe0) {
        codePoint = first & 0x0f;
        length = 2;
      } else if ((first & 0xf8) === 0xf0) {
        codePoint = first & 0x07;
        length = 3;
      } else {
        text += '\\ufffd';
        continue;
      }

      if (i + length > input.length) {
        text += '\\ufffd';
        break;
      }
      let valid = true;
      for (let j = 0; j < length; j += 1) {
        const next = input[i++];
        if ((next & 0xc0) !== 0x80) valid = false;
        codePoint = (codePoint << 6) | (next & 0x3f);
      }

      if (
        !valid ||
        (length === 1 && codePoint < 0x80) ||
        (length === 2 && codePoint < 0x800) ||
        (length === 3 && codePoint < 0x10000) ||
        codePoint > 0x10ffff ||
        (codePoint >= 0xd800 && codePoint <= 0xdfff)
      ) {
        text += '\\ufffd';
      } else {
        text += String.fromCodePoint(codePoint);
      }
    }
    return text;
  }
};
`;

async function registerWorklet(ctx: AudioContext): Promise<void> {
  const blob = new Blob([WORKLET_TEXT_DECODER, workletGlue, '\n', workletSource], {
    type: 'application/javascript',
  });
  const url = URL.createObjectURL(blob);
  try {
    await ctx.audioWorklet.addModule(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

type MicSession = {
  controller: AbortController;
  stream?: MediaStream;
  ctx?: AudioContext;
  node?: AudioWorkletNode;
  worker?: Worker;
  source?: MediaStreamAudioSourceNode;
};

type MicError = { error: unknown };

export function useMicrophone(settings: Settings) {
  const micStatus = ref<'idle' | 'starting' | 'running'>('idle');
  const meter = ref(0);
  const bypass = ref(false);
  const micError = shallowRef<MicError>();
  let session: MicSession | undefined;

  function stopMic() {
    const active = session;
    session = undefined;
    if (active) {
      const { ctx, stream, node, source, worker } = active;
      active.controller.abort();
      worker?.terminate();
      if (node) {
        node.port.onmessage = null;
        node.port.close();
        node.disconnect();
      }
      source?.disconnect();
      stream?.getTracks().forEach(track => track.stop());
      if (ctx && ctx.state !== 'closed') void ctx.close();
    }
    micStatus.value = 'idle';
    meter.value = 0;
  }

  async function startMic() {
    const { backend } = settings;
    if (session || backend === 'voice-isolator') return;
    const active: MicSession = { controller: new AbortController() };
    session = active;
    micError.value = undefined;
    micStatus.value = 'starting';
    function fail(error: unknown) {
      if (session !== active) return;
      stopMic();
      micError.value = { error };
    }

    try {
      const bytes = backend === 'rnnoise' ? undefined : await modelBytes(backend, active.controller.signal);
      if (session !== active) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      if (session !== active) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      active.stream = stream;

      const ctx = active.ctx = new AudioContext({
        sampleRate: RNNOISE_SAMPLE_RATE,
      });
      await ctx.resume();
      if (session !== active) return;
      await registerWorklet(ctx);
      if (session !== active) return;

      const node = active.node = new AudioWorkletNode(ctx, 'nnnoiseless-denoiser', {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        outputChannelCount: [1],
      });

      node.port.onmessage = ({ data: message }) => {
        if (session !== active) return;
        if (message.type === 'vad') {
          meter.value = Math.max(0, Math.min(1, message.value));
        } else if (message.type === 'ready') {
          micStatus.value = 'running';
        } else if (message.type === 'error') {
          fail(message.message);
        }
      };

      if (backend === 'rnnoise') {
        const wasmBytes = await (await fetch(workletWasmUrl, { signal: active.controller.signal })).arrayBuffer();
        if (session !== active) return;
        const module = await WebAssembly.compile(wasmBytes);
        if (session !== active) return;
        node.port.postMessage({
          type: 'init', module, backend,
          attenuationDb: settings.attenuationDb, vadThreshold: settings.vadThreshold,
        });
      } else {
        const worker = active.worker = enhancerWorker();
        worker.onerror = event => fail(event.message || 'Cannot start ONNX Runtime');
        worker.onmessage = ({ data }) => fail(data.error);
        const { port1, port2 } = new MessageChannel();
        node.port.postMessage({ type: 'enhancer', port: port1 }, [port1]);
        worker.postMessage({ bytes, port: port2, name: backend }, [port2]);
      }

      const source = active.source = ctx.createMediaStreamSource(stream);
      source.connect(node);
      node.connect(ctx.destination);
      node.port.postMessage({ type: 'bypass', value: bypass.value });
    } catch (error) {
      fail(error);
    }
  }

  watch(() => settings.backend, () => {
    if (!session) return;
    // Rebuild the capture chain with the new backend instead of dropping the
    // microphone: overlapping restarts are safe because startMic bails at
    // every checkpoint once its session has been replaced.
    stopMic();
    void startMic();
  });

  watch([() => settings.attenuationDb, () => settings.vadThreshold], ([attenuation, vad]) => {
    const port = session?.node?.port;
    port?.postMessage({ type: 'attenuation', value: attenuation });
    port?.postMessage({ type: 'vadThreshold', value: vad });
  });

  watch(bypass, value => {
    session?.node?.port.postMessage({ type: 'bypass', value });
  });

  onBeforeUnmount(stopMic);

  return { micStatus, micError, meter, bypass, startMic, stopMic };
}
