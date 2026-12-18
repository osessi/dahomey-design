import type { Figure, Part, Vec3 } from "../types";

const hex = (cx: number, cy: number, R: number): [number, number][] =>
  Array.from({ length: 6 }, (_, k): [number, number] => [cx + R * Math.cos((k * Math.PI) / 3 + 0.26), cy + R * Math.sin((k * Math.PI) / 3 + 0.26)]);
const hole = (cx: number, cy: number, z: number, r: number, group?: string): Part => ({ kind: "panel", face: "z", at: z, rect: [cx - r, cy - r, cx + r, cy + r], r, plate: true, ...(group ? { group } : {}) });
const thread = (z: number): Part => ({
  kind: "line",
  points: Array.from({ length: 9 }, (_, k): Vec3 => {
    const a = -Math.PI / 4 + (k / 8) * Math.PI;
    return [4.6 * Math.cos(a), 4.6 * Math.sin(a), z + k * 0.25];
  }),
});

const figure: Figure = {
  slug: "industrie-nut-bolt",
  title: "Boulon et écrous",
  description: "Un boulon debout, son écrou et une rondelle : l'écrou remonte le filetage, les pièces posées se soulèvent.",
  category: "industrie",
  tags: ["boulon", "écrou", "rondelle", "visserie", "fixation", "quincaillerie", "mécanique"],
  pro: false,
  parts: [
    { kind: "slab", points: hex(0, 0, 10), z: 0, h: 6, r: 0.8 },
    { kind: "cyl", at: [0, 0, 6], radius: 4.6, h: 34, inset: 0.6 },
    ...[12, 15, 18, 21, 24, 27, 30, 33, 36].map(thread),
    { kind: "slab", points: hex(0, 0, 9), z: 14, h: 7, r: 0.8, group: "nut", tone: "accent" },
    hole(0, 0, 21, 4.6, "nut"),
    { kind: "cyl", at: [26, -6, 0], radius: 8, h: 1.4, inset: 1, group: "washer" },
    hole(26, -6, 1.4, 4, "washer"),
    { kind: "slab", points: hex(10, 24, 8), z: 0, h: 6, r: 0.8, group: "loose" },
    hole(10, 24, 6, 4, "loose"),
  ],
  groups: { nut: { move: [0, 0, 12] }, washer: { move: [0, 0, 6] }, loose: { move: [0, 0, 6] } },
  mark: "nut",
};

export default figure;
