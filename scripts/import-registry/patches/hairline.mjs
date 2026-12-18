// Hand fixes to Hairline UI files, kept across re-imports (see import.mjs).
export default {
  files: {
    // Recorded samples can stand in for the synthesised interface sounds (the site's demos use
    // Kenney's CC0 sounds); without them the component synthesises its own, as before.
    "ui-sounds.ts": [
      [
        "export function playSound(name: UiSound, volume = 0.5) {\n  const ctx = audio();\n  if (!ctx) return;\n  const out = ctx.createGain();\n  out.gain.value = Math.max(0, Math.min(1, volume)) * 0.5;\n  out.connect(ctx.destination);\n",
        `const samples: Partial<Record<UiSound, string>> = {};
const buffers = new Map<string, Promise<AudioBuffer | null>>();

/** Plays recorded sounds in place of the synthesised ones: setUiSounds({ success: "/sounds/done.mp3" }). */
export function setUiSounds(map: Partial<Record<UiSound, string>>) {
  Object.assign(samples, map);
}

function sample(ctx: AudioContext, url: string) {
  if (!buffers.has(url)) {
    buffers.set(
      url,
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((data) => ctx.decodeAudioData(data))
        .catch(() => null),
    );
  }
  return buffers.get(url)!;
}

export function playSound(name: UiSound, volume = 0.5) {
  const ctx = audio();
  if (!ctx) return;
  const out = ctx.createGain();
  out.gain.value = Math.max(0, Math.min(1, volume)) * 0.5;
  out.connect(ctx.destination);
  const url = samples[name];
  if (url) {
    out.gain.value = Math.max(0, Math.min(1, volume));
    void sample(ctx, url).then((buffer) => {
      if (!buffer) return out.disconnect();
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.connect(out);
      src.onended = () => out.disconnect();
      src.start();
    });
    return;
  }
`,
      ],
    ],
  },
};
