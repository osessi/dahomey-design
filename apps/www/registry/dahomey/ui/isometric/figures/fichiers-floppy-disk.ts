import type { Figure, Part } from "../types";

/** A floppy disk lying flat, its metal shutter on the near edge. */
function floppy(x: number, y: number, z: number, g: string | undefined, shutter: string | undefined, tone: "base" | "accent"): Part[] {
  return [
    { kind: "slab", points: [[x, y], [x + 48, y], [x + 48, y + 48], [x + 4, y + 48], [x, y + 44]], z, h: 2.4, r: 1.5, group: g, tone },
    { kind: "panel", face: "z", at: z + 2.4, rect: [x + 4, y + 6, x + 30, y + 42], r: 1.5, plate: true, group: g },
    ...[14, 20, 26].map((v): Part => ({ kind: "line", points: [[x + 8, y + v, z + 2.4], [x + 26, y + v, z + 2.4]], group: g })),
    { kind: "panel", face: "z", at: z + 2.4, rect: [x + 36, y + 20, x + 46, y + 26], r: 0.8, group: g },
    { kind: "box", at: [x + 33, y + 10, z + 2.4], size: [15, 18, 0.6], r: 0.6, inset: 0.2, group: shutter ?? g },
  ];
}

const figure: Figure = {
  slug: "fichiers-floppy-disk",
  title: "Disquettes",
  description: "Deux disquettes, l'icône de l'enregistrement : celle du dessus se soulève, le volet de l'autre coulisse.",
  category: "fichiers",
  tags: ["disquette", "enregistrer", "sauvegarde", "rétro", "support", "icône"],
  pro: false,
  parts: [...floppy(0, 0, 0, undefined, "shutter", "base"), ...floppy(10, -14, 6, "top", undefined, "accent")],
  groups: { shutter: { move: [0, 14, 0] }, top: { move: [0, 0, 12] } },
  mark: "top",
};

export default figure;
