import type { Figure } from "../types";

// A friendly robot assistant: a head with a face screen and two eyes, an antenna, a body with a chest light.
const figure: Figure = {
  slug: "ia-robot-assistant",
  title: "Robot assistant",
  description: "Un robot assistant, écran-visage et antenne : la tête se lève pour répondre, la main se tend vers le visiteur.",
  category: "ia",
  tags: ["robot", "assistant", "agent", "ia", "chatbot", "aide"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -3], radius: 30, h: 3, inset: 1.2 },
    { kind: "cyl", axis: "y", at: [0, -26, 22], radius: 4.5, h: 8, inset: 0.8 },
    { kind: "box", at: [-14, -18, 0], size: [28, 36, 34], r: 8 },
    { kind: "cyl", axis: "x", at: [14, -6, 22], radius: 4, h: 2, inset: 0.6, tone: "accent" },
    { kind: "panel", face: "x", at: 14, rect: [-10, 8, 10, 14], r: 2 },
    { kind: "cyl", at: [0, 0, 34], radius: 5, h: 5 },
    { kind: "line", points: [[0, 0, 62], [0, 0, 72]], strong: true, group: "head" },
    { kind: "sphere", at: [0, 0, 74], radius: 3, group: "head", tone: "accent" },
    { kind: "box", at: [-16, -20, 38], size: [32, 40, 26], r: 9, group: "head" },
    { kind: "panel", face: "x", at: 16, rect: [-14, 42, 14, 60], r: 6, plate: true, group: "head" },
    { kind: "dots", points: [[16, -7, 52], [16, 7, 52]], level: "on", size: 2.2, group: "head" },
    { kind: "line", points: [[16, -5, 46], [16, 0, 45], [16, 5, 46]], strong: true, group: "head" },
    { kind: "cyl", axis: "x", at: [-16, 0, 51], radius: 4, h: 0.1, inset: 0.6, group: "head" },
    { kind: "cyl", axis: "y", at: [0, 18, 22], radius: 4.5, h: 8, inset: 0.8, group: "hand" },
    { kind: "sphere", at: [0, 28, 22], radius: 4.4, group: "hand" },
  ],
  groups: { head: { move: [0, 0, 8] }, hand: { move: [8, 8, 4] } },
  mark: "head",
};

export default figure;
