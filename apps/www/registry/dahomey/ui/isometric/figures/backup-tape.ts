import type { Figure, Part } from "../types";

/** A tape cartridge lying flat: a shell, two reel hubs seen through the top, a write-protect tab. */
function cartridge(x: number, y: number, z: number, group: string, lit: boolean): Part[] {
  return [
    { kind: "box", at: [x, y, z], size: [22, 24, 6], r: 1.5, group, tone: lit ? "accent" : "base" },
    { kind: "cyl", at: [x + 9, y + 8, z + 6], radius: 4, h: 0.5, inset: 0.5, group },
    { kind: "cyl", at: [x + 9, y + 17, z + 6], radius: 4, h: 0.5, inset: 0.5, group },
    { kind: "line", points: [[x + 17, y + 4, z + 6], [x + 17, y + 20, z + 6]], group },
  ];
}

const figure: Figure = {
  slug: "backup-tape",
  title: "Sauvegarde sur bande",
  description: "Un lecteur de bandes et ses cartouches de sauvegarde : la cartouche sous le pointeur sort ou se soulève.",
  category: "donnees",
  tags: ["sauvegarde", "bande", "cartouche", "archive", "backup", "lto"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [36, 36, 18], r: 2.5 },
    { kind: "panel", face: "x", at: 36, rect: [5, 7.5, 31, 16.5], r: 1.5, plate: true },
    { kind: "dots", points: [[36, 30, 4], [36, 27, 4]], level: "on", size: 1 },
    { kind: "line", points: [[36, 4, 4], [36, 18, 4]] },
    ...cartridge(35, 6, 9, "load", true),
    ...cartridge(4, 44, 0, "t0", false),
    ...cartridge(4, 44, 6, "t1", false),
  ],
  groups: { load: { move: [12, 0, 0] }, t0: { move: [0, 6, 0] }, t1: { move: [0, 0, 8] } },
  mark: "load",
};

export default figure;
