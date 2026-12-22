export const HOP: 320;
export const DELAY: 704;

/** Initialize the WebAssembly module once per page. */
export function init(wasmUrl?: string | URL | BufferSource | WebAssembly.Module): Promise<void>;

export interface LargeStream {
    /** Samples per frame: 320 (6.67 ms at 48 kHz). */
    hop: 320;
    /** Algorithmic delay in samples: 704 (14.67 ms). */
    delay: 704;
    /** Feed one frame, receive one aligned output frame. */
    push(frame: Float32Array): Float32Array;
    /** Forget all history and reuse the weights. */
    reset(): void;
}

/** Create one live 48 kHz mono stream from the large model bytes. */
export function createLargeStream(modelBytes: Uint8Array): LargeStream;

export interface OfflineResult {
    output: Float32Array;
    elapsed: number;
}

/** Render a finite clip in one pass; output length equals input length. */
export function renderOffline(
    modelBytes: Uint8Array,
    samples: Float32Array,
    progress?: (percent: number) => void,
): OfflineResult;

export { LargeDenoiser } from './nnnoiseless.js';
