# nnnoiseless-engine

Dependency-free speech denoising in the browser: the pure-Rust `large`
streaming engine compiled to WebAssembly. Bit-exact with the ONNX graph it
replaces, much faster than ONNX Runtime Web, and a fraction of its size.

## Contents

- `nnnoiseless.js` / `nnnoiseless_bg.wasm` — wasm-pack build (`--target web`)
- `index.js` / `index.d.ts` — streaming and offline wrappers
- `models/` — production ONNX weights; `large.onnx` is the engine's pinned graph

## Requirements

48 kHz mono floating-point PCM in, 48 kHz mono out. The wasm module requires
relaxed-simd support (all modern Chrome, Firefox and Safari); `init()` rejects
where it is missing.

## Usage

```js
import { init, createLargeStream, renderOffline, HOP } from 'nnnoiseless-engine';

await init(); // or init(new URL('nnnoiseless_bg.wasm', import.meta.url))
const model = new Uint8Array(await (await fetch('models/large.onnx')).arrayBuffer());

// Live streaming: one frame in, one aligned frame out.
const stream = createLargeStream(model);
workletPort.onmessage = ({ data: frame }) => {
    const output = stream.push(frame); // frame.length === HOP
    workletPort.postMessage(output, [output.buffer]);
};

// Offline rendering of a finite clip, length-preserving.
const { output, elapsed } = renderOffline(model, samples);
```

The stream contract: feed exactly `HOP` (320) samples per call. Output lags
input by `DELAY` (704) samples internally; the wrapper pre-seeds the delay so
every call returns a full aligned frame from the start.

## From GitHub Releases

Download `nnnoiseless-engine-<version>.tar.gz` from the release page and either
unpack it into your project or install it as a file dependency:

```sh
npm install ./nnnoiseless-engine-<version>.tar.gz
```
