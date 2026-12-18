import type { Figure, Part, Vec3 } from "../types";

// Two walkie-talkies facing +y, signal arcs between their aerials.
const radio = (x: number, g: string, accent = false): Part[] => [
  { kind: "box", at: [x, 0, 0], size: [18, 12, 40], r: 4, group: g, tone: accent ? "accent" : "base" },
  { kind: "cyl", at: [x + 13, 6, 40], radius: 1.8, h: 20, group: g },
  { kind: "box", at: [x + 4, 4, 40], size: [5, 4, 3], r: 1, group: g },
  { kind: "panel", face: "y", at: 12, rect: [x + 3, 24, x + 15, 34], r: 1.5, plate: true, group: g },
  ...[0, 1, 2, 3].map((k): Part => ({ kind: "line", points: [[x + 4, 12.1, 8 + k * 3.4], [x + 14, 12.1, 8 + k * 3.4]], group: g })),
  { kind: "box", at: [x - 1.6, 3, 18], size: [1.6, 6, 9], r: 0.8, group: g },
];
const arc = (x: number, r: number, side: 1 | -1): Vec3[] => Array.from({ length: 9 }, (_, k): Vec3 => {
  const a = -0.8 + (1.6 * k) / 8;
  return [x + side * r * Math.cos(a), 6, 64 + r * Math.sin(a)];
});

const figure: Figure = {
  slug: "communication-walkie-talkie",
  title: "Talkies-walkies",
  description: "Deux talkies-walkies qui se parlent : celui sous le pointeur se lève pour émettre, ses ondes avec lui.",
  category: "communication",
  tags: ["talkie-walkie", "radio", "émetteur", "terrain", "équipe", "liaison"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -8, -3], size: [96, 30, 3], r: 4 },
    ...radio(0, "a"),
    ...[6, 11].map((r): Part => ({ kind: "line", points: arc(13, r, 1), group: "a" })),
    ...radio(58, "b", true),
    ...[6, 11].map((r): Part => ({ kind: "line", points: arc(71, r, -1), group: "b", strong: r === 6 })),
  ],
  groups: { a: { move: [0, 0, 10] }, b: { move: [0, 0, 10] } },
  mark: "b",
};

export default figure;
