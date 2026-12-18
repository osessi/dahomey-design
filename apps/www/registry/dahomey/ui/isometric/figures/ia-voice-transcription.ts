import type { Figure, Part } from "../types";

// Speech to text: a waveform of bars on a pad, and the transcript sheet it writes, rising behind.
const H = [6, 12, 20, 14, 28, 18, 34, 22, 12, 26, 16, 8, 4];

const figure: Figure = {
  slug: "ia-voice-transcription",
  title: "Transcription vocale",
  description: "Une onde vocale en barres et la transcription qu'elle écrit : l'onde s'élève, la feuille transcrite sort vers le haut.",
  category: "ia",
  tags: ["voix", "transcription", "parole", "audio", "dictée", "sous-titres"],
  pro: false,
  parts: [
    { kind: "box", at: [0, -40, 4], size: [70, 2, 50], r: 2, group: "sheet" },
    ...[0, 1, 2, 3, 4, 5].map((k): Part => ({ kind: "line", points: [[8, -38, 46 - k * 6], [k === 5 ? 34 : 60, -38, 46 - k * 6]], group: "sheet" })),
    { kind: "box", at: [-8, -30, 0], size: [86, 44, 4], r: 6 },
    ...H.map((h, k): Part => ({ kind: "box", at: [-2 + k * 6, -12, 4], size: [3.6, 6, h], r: 1.6, inset: 0.4, group: "wave", tone: k === 6 ? "accent" : "base" })),
  ],
  groups: { wave: { move: [0, 0, 6] }, sheet: { move: [0, 0, 12] } },
  mark: "wave",
};

export default figure;
