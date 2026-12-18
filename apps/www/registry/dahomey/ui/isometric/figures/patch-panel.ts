import type { Figure, Part } from "../types";

// A patch panel on its frame; four cords plugged into the upper row hang down in loops.
const ports = Array.from({ length: 8 }, (_, k) => 6 + k * 9);
const cords = [0, 2, 3, 6].map((k, i) => ({ id: `c${i}`, y: ports[k] }));

const figure: Figure = {
  slug: "patch-panel",
  title: "Panneau de brassage",
  description: "Un panneau de brassage et ses cordons : la fiche sous le pointeur se débranche, son câble reste attaché.",
  category: "donnees",
  tags: ["brassage", "câble", "rj45", "réseau", "baie", "ethernet"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -2, -3], size: [8, 4, 40], r: 1 },
    { kind: "box", at: [0, 0, 6], size: [6, 80, 26], r: 2 },
    { kind: "box", at: [-6, 76, -3], size: [8, 4, 40], r: 1 },
    ...ports.flatMap((y): Part[] => [
      { kind: "panel", face: "x", at: 6, rect: [y - 3, 22, y + 3, 27], r: 0.8, plate: true },
      { kind: "panel", face: "x", at: 6, rect: [y - 3, 11, y + 3, 16], r: 0.8, plate: true },
    ]),
    { kind: "dots", points: ports.map((y) => [6, y, 29.5] as [number, number, number]), level: "off", size: 0.7 },
    ...cords.flatMap((c, i): Part[] => [
      { kind: "line", points: [[13, c.y, 24.5], [22, c.y - 4, -4]], ends: [c.id, null], strong: true },
      { kind: "box", at: [6, c.y - 2.5, 22], size: [7, 5, 5], r: 1, group: c.id, tone: i === 1 ? "accent" : "base" },
    ]),
  ],
  groups: Object.fromEntries(cords.map((c) => [c.id, { move: [10, 0, 2] }])),
  mark: "c1",
};

export default figure;
