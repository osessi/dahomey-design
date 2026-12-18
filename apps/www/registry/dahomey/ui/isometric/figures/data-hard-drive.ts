import type { Figure } from "../types";

// An open hard disk: the platter on its spindle, the read arm resting beside it.
const figure: Figure = {
  slug: "data-hard-drive",
  title: "Disque dur ouvert",
  description: "Un disque dur sans son capot : le plateau se soulève de son axe, le bras de lecture pivote vers lui.",
  category: "donnees",
  tags: ["disque dur", "hdd", "stockage", "plateau", "matériel", "sauvegarde"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [70, 48, 6], r: 3 },
    { kind: "panel", face: "z", at: 6, rect: [3, 3, 67, 45], r: 2, plate: true },
    ...[[4, 4], [66, 4], [4, 44], [66, 44]].map(([x, y]) => ({ kind: "cyl" as const, at: [x, y, 6] as [number, number, number], radius: 1.3, h: 0.6, inset: 0.4 })),
    { kind: "cyl", at: [26, 24, 6], radius: 20, h: 2, inset: 1, group: "platter", tone: "accent" },
    { kind: "line", closed: true, points: Array.from({ length: 40 }, (_, k) => [26 + 12 * Math.cos((k / 40) * Math.PI * 2), 24 + 12 * Math.sin((k / 40) * Math.PI * 2), 8] as [number, number, number]), group: "platter" },
    { kind: "cyl", at: [26, 24, 8], radius: 5, h: 1.5, inset: 0.6, group: "platter" },
    { kind: "cyl", at: [58, 36, 6], radius: 5, h: 3, inset: 0.8, group: "arm" },
    { kind: "slab", points: [[60.2, 33.3], [41, 19.8], [39, 22.2], [55.8, 38.7]], z: 9, h: 1.2, r: 0.8, group: "arm" },
    { kind: "box", at: [38, 18, 8], size: [5, 3, 1.5], r: 0.6, inset: 0.3, group: "arm" },
  ],
  groups: { platter: { move: [0, 0, 10] }, arm: { move: [-6, -3, 3] } },
  mark: "platter",
};

export default figure;
