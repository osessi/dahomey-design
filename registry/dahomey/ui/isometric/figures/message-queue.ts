import type { Figure, Part } from "../types";

// Messages waiting in a channel, first in, first out: envelopes on a track.
const msgs = [0, 1, 2, 3, 4].map((i) => ({ id: `m${i}`, x: 4 + i * 17 }));

const envelope = (x: number, id: string, lit: boolean): Part[] => [
  { kind: "box", at: [x, 4, 3], size: [13, 18, 8], r: 1.2, group: id, tone: lit ? "accent" : "base" },
  { kind: "line", points: [[x + 0.8, 4.8, 11], [x + 6.5, 13, 11], [x + 12.2, 4.8, 11]], group: id },
];

const figure: Figure = {
  slug: "message-queue",
  title: "File de messages",
  description: "Des messages en file dans leur couloir, le premier arrivé sort le premier : celui sous le pointeur se soulève.",
  category: "donnees",
  tags: ["file", "queue", "messages", "événements", "asynchrone", "broker"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [92, 26, 3], r: 2 },
    { kind: "box", at: [0, 0, 3], size: [92, 2.5, 5], r: 1 },
    ...msgs.flatMap((m, i) => envelope(m.x, m.id, i === 4)),
    { kind: "box", at: [0, 23.5, 3], size: [92, 2.5, 5], r: 1 },
    { kind: "box", at: [92, -2, 0], size: [6, 30, 22], r: 2 },
    { kind: "panel", face: "x", at: 98, rect: [4, 5, 24, 16], r: 2 },
  ],
  groups: Object.fromEntries(msgs.map((m) => [m.id, { move: [0, 0, 10] }])),
  mark: "m4",
  spread: 0.2,
};

export default figure;
