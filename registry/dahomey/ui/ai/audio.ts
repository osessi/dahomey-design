/*
 * Web Audio helpers of the AI family: opening the microphone with honest failure reasons,
 * and a level meter on any stream or media element (an AnalyserNode read on demand).
 * Nothing here draws or animates: components read `level()` or `bars()` in their own frame.
 */

export type MicFailure = "unsupported" | "denied" | "unavailable";

export type MicResult = { ok: true; stream: MediaStream } | { ok: false; reason: MicFailure };

/** Asks for the microphone; says why when it cannot (no API, refused, no device). */
export async function openMicrophone(constraints: MediaTrackConstraints = {}): Promise<MicResult> {
  const media = typeof navigator === "undefined" ? undefined : navigator.mediaDevices;
  if (!media?.getUserMedia) return { ok: false, reason: "unsupported" };
  try {
    const stream = await media.getUserMedia({
      audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, ...constraints },
    });
    return { ok: true, stream };
  } catch (error) {
    const name = (error as { name?: string })?.name;
    return { ok: false, reason: name === "NotAllowedError" || name === "SecurityError" ? "denied" : "unavailable" };
  }
}

/** Stops every track of a stream: the browser's recording light goes off. */
export function releaseStream(stream: MediaStream | null | undefined): void {
  stream?.getTracks().forEach((t) => t.stop());
}

export const MIC_FAILURE_TEXT: Record<MicFailure, string> = {
  unsupported: "Ce navigateur ne peut pas enregistrer ici.",
  denied: "L'accès au micro a été refusé. Autorise-le dans les réglages du site.",
  unavailable: "Aucun micro disponible.",
};

/** Loudness 0..1 of time-domain bytes (128 = silence), with a gain so speech fills the range. */
export function levelFromBytes(bytes: ArrayLike<number>, gain = 3.2): number {
  if (bytes.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < bytes.length; i++) {
    const v = (bytes[i] - 128) / 128;
    sum += v * v;
  }
  return Math.min(1, Math.sqrt(sum / bytes.length) * gain);
}

/**
 * `n` bar heights 0..1 from frequency bytes, on a log scale between `minHz` and `maxHz`, so
 * the voice band spreads over the bars instead of crowding the first few.
 */
export function bandLevels(freq: ArrayLike<number>, n: number, sampleRate: number, minHz = 90, maxHz = 6000): number[] {
  const out = new Array<number>(n).fill(0);
  if (freq.length === 0 || n <= 0) return out;
  const nyquist = sampleRate / 2;
  const binHz = nyquist / freq.length;
  for (let b = 0; b < n; b++) {
    const lo = minHz * (maxHz / minHz) ** (b / n);
    const hi = minHz * (maxHz / minHz) ** ((b + 1) / n);
    const from = Math.min(freq.length - 1, Math.floor(lo / binHz));
    const to = Math.min(freq.length, Math.max(from + 1, Math.floor(hi / binHz)));
    let peak = 0;
    for (let i = from; i < to; i++) peak = Math.max(peak, freq[i]);
    out[b] = Math.min(1, Math.max(0, (peak - 40) / 170));
  }
  return out;
}

export type LevelMeter = {
  /** Smoothed loudness 0..1, right now. */
  level(): number;
  /** `n` frequency bars 0..1, right now. */
  bars(n: number): number[];
  /** The raw waveform, -1..1, right now (`fftSize` points). */
  waveform(): Float32Array;
  readonly sampleRate: number;
  close(): void;
};

type AudioCtor = typeof AudioContext;
export function audioContextClass(): AudioCtor | undefined {
  if (typeof window === "undefined") return undefined;
  return window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
}

// An element can be wired into Web Audio only once: its source node is kept here.
const elementSources = new WeakMap<HTMLMediaElement, { ctx: AudioContext; node: MediaElementAudioSourceNode }>();

/**
 * A meter on a microphone stream (not played back) or on a media element (still heard: it
 * is routed on to the speakers). Returns null without Web Audio.
 */
export function createLevelMeter(source: MediaStream | HTMLMediaElement, { smoothing = 0.6 } = {}): LevelMeter | null {
  const Ctx = audioContextClass();
  if (!Ctx) return null;
  let ctx: AudioContext;
  let node: AudioNode;
  let ownsContext = true;
  if (typeof MediaStream !== "undefined" && source instanceof MediaStream) {
    ctx = new Ctx();
    node = ctx.createMediaStreamSource(source);
  } else {
    const el = source as HTMLMediaElement;
    const known = elementSources.get(el);
    if (known) {
      ctx = known.ctx;
      node = known.node;
    } else {
      ctx = new Ctx();
      const created = ctx.createMediaElementSource(el);
      created.connect(ctx.destination);
      elementSources.set(el, { ctx, node: created });
      node = created;
    }
    ownsContext = false;
  }
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = smoothing;
  node.connect(analyser);
  if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
  const time = new Uint8Array(analyser.fftSize);
  const freq = new Uint8Array(analyser.frequencyBinCount);
  const wave = new Float32Array(analyser.fftSize);
  let smooth = 0;
  return {
    sampleRate: ctx.sampleRate,
    level() {
      analyser.getByteTimeDomainData(time);
      const raw = levelFromBytes(time);
      // Fast attack, slower release: speech reads as syllables, not flicker.
      smooth += (raw - smooth) * (raw > smooth ? 0.55 : 0.18);
      return smooth;
    },
    bars(n) {
      analyser.getByteFrequencyData(freq);
      return bandLevels(freq, n, ctx.sampleRate);
    },
    waveform() {
      analyser.getFloatTimeDomainData(wave);
      return wave;
    },
    close() {
      try {
        node.disconnect(analyser);
      } catch {
        // Already disconnected.
      }
      if (ownsContext) void ctx.close().catch(() => undefined);
    },
  };
}
