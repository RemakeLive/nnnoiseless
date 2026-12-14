// AudioWorklet processor for the streaming denoiser.
//
// This file is never loaded on its own. `main.ts` concatenates it with the
// `no-modules` wasm-bindgen glue and registers the result via a blob URL,
// because an AudioWorkletGlobalScope has no `fetch` and so cannot load a wasm
// module by URL itself. The compiled `WebAssembly.Module` is handed over from
// the main thread instead, and instantiated synchronously here.
//
// The `wasm_bindgen` binding below comes from that prepended glue.

/* global wasm_bindgen, registerProcessor, AudioWorkletProcessor, sampleRate */

type WorkletWasm = typeof wasm_bindgen & {
  initSync(module: { module: WebAssembly.Module }): InitOutput;
  HushDenoiser: {
    fromModelBytes(modelBytes: Uint8Array, attenuationLimitDb: number): HushBinding;
  };
};

type HushBinding = {
  readonly sampleRate: number;
  readonly latencySamples: number;
  readonly lsnrDb: number;
  push(input: Float32Array): Float32Array;
  finish(): Float32Array;
  reset(): void;
  setAttenuationLimitDb(db: number): void;
};

const wasm = wasm_bindgen as WorkletWasm;

// ONNX runs asynchronously in a dedicated worker. Keep a few hops in
// reserve for scheduling jitter, with a hard limit on latency and memory.
class EnhancerStream {
  private frame = new Float32Array(0);
  private filled = 0;
  private pending = 0;
  private ring = new Float32Array(8192);
  private read = 0;
  private available = 0;
  private playing = false;
  private failed = false;

  constructor(private port: MessagePort, private status: MessagePort) {
    port.onmessage = ({ data }) => {
      if (data.hop) {
        this.frame = new Float32Array(data.hop);
        status.postMessage({ type: 'ready' });
        return;
      }
      this.pending--;
      for (const sample of data as Float32Array) {
        this.ring[(this.read + this.available++) % this.ring.length] = sample;
      }
    };
  }

  process(input: Float32Array, output: Float32Array) {
    const hop = this.frame.length;
    if (!hop || this.failed) return;
    for (const sample of input) {
      this.frame[this.filled++] = sample;
      if (this.filled === hop) {
        if (this.available + (this.pending + 1) * hop > this.ring.length) {
          this.failed = true;
          this.status.postMessage({ type: 'error', message: 'Inference fell behind. Try FastEnhancer tiny or RNNoise.' });
          return;
        }
        this.port.postMessage(this.frame);
        this.pending++;
        this.filled = 0;
      }
    }
    if (this.available >= 3 * hop) this.playing = true;
    if (this.available < output.length) this.playing = false;
    if (!this.playing) return;
    for (let i = 0; i < output.length; i++) {
      output[i] = this.ring[this.read];
      this.read = (this.read + 1) % this.ring.length;
    }
    this.available -= output.length;
  }
}

class NnnoiselessProcessor extends AudioWorkletProcessor {
  private denoiser: wasm_bindgen.Denoiser | null = null;
  private hush: HushBinding | null = null;
  private enhancer?: EnhancerStream;
  private bypass = false;
  private blockCount = 0;

  constructor() {
    super();

    this.port.onmessage = (event: MessageEvent<any>) => {
      const msg = event.data;
      try {
        switch (msg.type) {
          case 'enhancer':
            this.enhancer = new EnhancerStream(msg.port, this.port);
            break;
          case 'init': {
            wasm.initSync({ module: msg.module });
            if (msg.backend === 'hush') {
              this.hush = wasm.HushDenoiser.fromModelBytes(
                new Uint8Array(msg.modelBytes),
                msg.attenuationDb ?? 0,
              );
              if (sampleRate !== this.hush.sampleRate) {
                throw new Error(
                  `Hush requires a 16 kHz AudioContext, got ${sampleRate} Hz`,
                );
              }
            } else {
              this.denoiser = wasm.Denoiser.withSettings(
                msg.attenuationDb ?? 0,
                msg.vadThreshold ?? 0,
                0, // lookahead adds latency; keep the live path as tight as possible
              );
            }
            const active = this.hush ?? this.denoiser;
            this.port.postMessage({
              type: 'ready',
              latencySamples: active?.latencySamples ?? 0,
              // `sampleRate` is a global in the worklet scope.
              sampleRate,
              backend: msg.backend ?? 'rnnoise',
            });
            break;
          }
          case 'bypass':
            this.bypass = Boolean(msg.value);
            break;
          case 'attenuation':
            if (this.hush) this.hush.setAttenuationLimitDb(msg.value);
            else this.denoiser?.setAttenuationLimitDb(msg.value);
            break;
          case 'vadThreshold':
            this.denoiser?.setVadThreshold(msg.value);
            break;
          case 'reset':
            if (this.hush) this.hush.reset();
            else this.denoiser?.reset();
            break;
          default:
            break;
        }
      } catch (err) {
        this.port.postMessage({ type: 'error', message: String(err) });
      }
    };
  }

  process(inputs: Float32Array[][], outputs: Float32Array[][]): boolean {
    const input = inputs[0];
    const output = outputs[0];
    if (!output || output.length === 0) return true;

    const outChannel = output[0];
    const inChannel = input && input.length > 0 ? input[0] : null;

    // No input connected yet: emit silence but keep the node alive.
    if (!inChannel) {
      outChannel.fill(0);
      return true;
    }

    if (this.enhancer) {
      this.enhancer.process(inChannel, outChannel);
      if (this.bypass) outChannel.set(inChannel);
      if ((++this.blockCount & 15) === 0) {
        let peak = 0;
        for (const sample of outChannel) peak = Math.max(peak, Math.abs(sample));
        this.port.postMessage({ type: 'vad', value: peak });
      }
      return true;
    }
    if (!this.denoiser && !this.hush) return true;
    if (this.bypass) {
      outChannel.set(inChannel);
      return true;
    }

    // `push` buffers internally: it accepts the worklet's 128-sample blocks even
    // though the algorithm works in 480-sample frames, and returns at most as
    // many samples as it was given. It returns fewer only while filling its
    // delay line, which is why the tail is zeroed.
    const denoised = this.hush ? this.hush.push(inChannel) : this.denoiser!.push(inChannel);
    if (denoised.length < outChannel.length) {
      outChannel.fill(0);
    }
    outChannel.set(denoised.subarray(0, outChannel.length));

    // Copy to any further output channels so stereo destinations stay centred.
    for (let ch = 1; ch < output.length; ch += 1) {
      output[ch].set(outChannel);
    }

    // Reporting every block would flood the message port for no benefit; ~11ms
    // is plenty for a meter.
    this.blockCount += 1;
    if ((this.blockCount & 3) === 0) {
      const value = this.hush
        ? Math.max(0, Math.min(1, (this.hush.lsnrDb + 15) / 50))
        : this.denoiser!.vad;
      this.port.postMessage({ type: 'vad', value });
    }
    return true;
  }
}

registerProcessor('nnnoiseless-denoiser', NnnoiselessProcessor);
