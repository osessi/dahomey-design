/*
 * A recording made in the browser, as a WAV file: mono, 16-bit PCM, at the sample rate the
 * microphone gave. No library: the header is 44 bytes, written here. Pure, so tests hold
 * the header to the format.
 */

/** Joins the chunks a recorder delivered into one run of samples. */
export function joinSamples(chunks: readonly Float32Array[]): Float32Array {
  const length = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  const joined = new Float32Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.length;
  }
  return joined;
}

function writeText(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
}

/** Mono 16-bit PCM WAV of `samples` (each in −1…1, clamped). */
export function encodeWav(samples: Float32Array, sampleRate: number): ArrayBuffer {
  const bytesPerSample = 2;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  writeText(view, 0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeText(view, 8, "WAVE");
  writeText(view, 12, "fmt ");
  view.setUint32(16, 16, true); // PCM header size
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * bytesPerSample, true); // byte rate
  view.setUint16(32, bytesPerSample, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeText(view, 36, "data");
  view.setUint32(40, dataSize, true);
  let offset = 44;
  for (const sample of samples) {
    const s = Math.max(-1, Math.min(1, sample));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += bytesPerSample;
  }
  return buffer;
}

/** A WAV `Blob`, ready for an `<audio>` element or a download. */
export function wavBlob(samples: Float32Array, sampleRate: number): Blob {
  return new Blob([encodeWav(samples, sampleRate)], { type: "audio/wav" });
}

/** How long `sampleCount` samples last, in milliseconds. */
export function samplesDurationMs(sampleCount: number, sampleRate: number): number {
  return sampleRate <= 0 ? 0 : Math.round((sampleCount / sampleRate) * 1000);
}

/** The samples of at most `maxMs`: a recording never runs past the limit. */
export function trimToDuration(samples: Float32Array, sampleRate: number, maxMs: number): Float32Array {
  const max = Math.floor((maxMs / 1000) * sampleRate);
  return samples.length <= max ? samples : samples.subarray(0, max);
}

/**
 * The loudness outline of a recording in `buckets` bars, each 0..1 (peak of the bucket,
 * normalised to the loudest), for drawing a still waveform.
 */
export function peaks(samples: Float32Array, buckets: number): number[] {
  if (buckets <= 0) return [];
  const out = new Array<number>(buckets).fill(0);
  if (samples.length === 0) return out;
  const size = samples.length / buckets;
  let max = 0;
  for (let b = 0; b < buckets; b++) {
    const from = Math.floor(b * size);
    const to = Math.max(from + 1, Math.floor((b + 1) * size));
    let peak = 0;
    for (let i = from; i < to && i < samples.length; i++) peak = Math.max(peak, Math.abs(samples[i]));
    out[b] = peak;
    max = Math.max(max, peak);
  }
  return max > 0 ? out.map((p) => p / max) : out;
}
