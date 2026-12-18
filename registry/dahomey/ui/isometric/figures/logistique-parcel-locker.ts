import type { Figure, Part } from "../types";

const X = 16;
const cell = (y: number, z: number, w: number, h: number, group?: string): Part =>
  group
    ? { kind: "box", at: [X, y + 0.4, z + 0.4], size: [1.4, w - 0.8, h - 0.8], r: 0.8, inset: 0.4, group }
    : { kind: "panel", face: "x", at: X, rect: [y + 0.4, z + 0.4, y + w - 0.4, z + h - 0.4], r: 0.8, strong: true };
const knob = (y: number, z: number, group?: string): Part => ({ kind: "dots", points: [[X + 1.5, y, z]], size: 1.2, ...(group ? { group } : {}) });

const figure: Figure = {
  slug: "logistique-parcel-locker",
  title: "Consigne à colis",
  description: "Une consigne automatique : le casier sous le pointeur s'ouvre, le colis retiré sort de sa case.",
  category: "logistique",
  tags: ["consigne", "casier", "point relais", "colis", "retrait", "automatique"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [X, 66, 50], r: 1.5 },
    { kind: "box", at: [-1, -1, 50], size: [X + 2, 68, 3], r: 1 },
    cell(0, 2, 14, 12),
    knob(11, 8),
    cell(0, 14, 14, 16, "a"),
    knob(11, 22, "a"),
    cell(0, 30, 14, 18),
    knob(11, 39),
    cell(14, 2, 16, 20),
    knob(27, 12),
    cell(14, 22, 16, 12),
    knob(27, 28),
    { kind: "panel", face: "x", at: X, rect: [14.4, 34.4, 29.6, 47.6], r: 0.8, plate: true },
    { kind: "box", at: [X - 6, 16.5, 34.6], size: [8, 11, 8], r: 0.8, group: "parcel", tone: "accent" },
    { kind: "panel", face: "x", at: X, rect: [30.4, 30.4, 43.6, 47.6], r: 1, plate: true, strong: true },
    { kind: "panel", face: "x", at: X, rect: [32, 39, 42, 46], r: 0.8 },
    { kind: "dots", points: [0, 1, 2].flatMap((i) => [0, 1, 2].map((j): [number, number, number] => [X, 34 + j * 3.2, 36.5 - i * 2.2])), size: 0.9, level: "off" },
    cell(30, 2, 14, 28, "b"),
    knob(41, 16, "b"),
    cell(44, 2, 22, 14),
    knob(63, 9),
    cell(44, 16, 22, 16, "c"),
    knob(63, 24, "c"),
    cell(44, 32, 22, 16),
    knob(63, 40),
  ],
  groups: { parcel: { move: [12, 0, 0] }, a: { move: [6, 0, 0] }, b: { move: [6, 0, 0] }, c: { move: [6, 0, 0] } },
  mark: "parcel",
};

export default figure;
