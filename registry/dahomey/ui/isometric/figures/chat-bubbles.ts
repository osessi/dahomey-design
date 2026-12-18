import type { Figure, Part } from "../types";

/** A speech bubble: a rounded slab with a tail and lines of text on top. */
function bubble(x: number, y: number, z: number, w: number, d: number, group: string, left: boolean, lines: number[], tone: "base" | "accent"): Part[] {
  const tail: [number, number][] = left
    ? [[x + 4, y + d - 1], [x + 12, y + d - 1], [x + 2, y + d + 6]]
    : [[x + w - 1, y + 4], [x + w - 1, y + 12], [x + w + 6, y + 2]];
  return [
    { kind: "slab", points: tail, z, h: 4, r: 0.8, group, tone },
    { kind: "box", at: [x, y, z], size: [w, d, 4], r: 6, group, tone },
    ...lines.map((len, i): Part => ({ kind: "line", points: [[x + 6, y + 7 + i * 6, z + 4], [x + 6 + len, y + 7 + i * 6, z + 4]], group })),
  ];
}

const figure: Figure = {
  slug: "chat-bubbles",
  title: "Conversation avec un assistant",
  description: "Trois bulles de conversation empilées : la réponse sous le pointeur monte d'un cran.",
  category: "ia",
  tags: ["chat", "assistant", "conversation", "bulle", "message", "ia", "chatbot"],
  pro: false,
  parts: [
    ...bubble(0, 0, 0, 46, 26, "q1", true, [30, 20], "base"),
    ...bubble(22, -18, 16, 52, 32, "a1", false, [36, 40, 22], "accent"),
    ...bubble(4, 6, 34, 40, 20, "q2", true, [24], "base"),
  ],
  groups: { q1: { move: [0, 0, 6] }, a1: { move: [0, 0, 6] }, q2: { move: [0, 0, 6] } },
  mark: "a1",
};

export default figure;
