import type { Figure, Part } from "../types";

// A phone standing on its dock, facing +y, and three message bubbles rising beside it.
const bubble = (x0: number, z0: number, w: number, h: number, g: string, out: boolean): Part[] => [
  { kind: "extrude", axis: "y", from: 20, to: 22, profile: [[x0, z0], [x0 + w, z0], [x0 + w, z0 + h], [x0, z0 + h]], r: 4, group: g, tone: out ? "accent" : "base" },
  { kind: "extrude", axis: "y", from: 20, to: 22, profile: out ? [[x0 + w - 8, z0 + 1], [x0 + w - 2, z0 + 1], [x0 + w + 2, z0 - 4]] : [[x0 + 2, z0 + 1], [x0 + 8, z0 + 1], [x0 - 2, z0 - 4]], r: 0.6, group: g, tone: out ? "accent" : "base" },
  { kind: "line", points: [[x0 + 5, 22.1, z0 + h - 5], [x0 + w - 5, 22.1, z0 + h - 5]], group: g },
  { kind: "line", points: [[x0 + 5, 22.1, z0 + h - 10], [x0 + w - 12, 22.1, z0 + h - 10]], group: g },
];

const figure: Figure = {
  slug: "communication-smartphone",
  title: "Messagerie mobile",
  description: "Un téléphone sur son socle et trois bulles de discussion : la bulle sous le pointeur monte au-dessus des autres.",
  category: "communication",
  tags: ["téléphone", "messages", "discussion", "sms", "smartphone", "conversation"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -4, -3], size: [110, 40, 3], r: 4 },
    { kind: "box", at: [-6, 6, 0], size: [40, 22, 4], r: 3 },
    { kind: "box", at: [-2, 12, 4], size: [32, 6, 64], r: 5 },
    { kind: "panel", face: "y", at: 18, rect: [1, 7, 27, 62], r: 3, plate: true },
    { kind: "panel", face: "y", at: 18, rect: [11, 64.5, 17, 65.5], r: 0.5 },
    ...[0, 1, 2, 3].map((k): Part => ({ kind: "box", at: [k % 2 ? 4 : 10, 18, 16 + k * 11], size: [k % 2 ? 16 : 14, 1, 7], r: 2.5, inset: 0.4, tone: k % 2 ? "base" : "base" })),
    ...bubble(38, 50, 30, 15, "b2", false),
    ...bubble(44, 28, 32, 15, "b1", true),
    ...bubble(36, 6, 26, 15, "b0", false),
  ],
  groups: { b2: { move: [0, 0, 6] }, b1: { move: [0, 8, 4] }, b0: { move: [0, 0, 6] } },
  mark: "b1",
};

export default figure;
