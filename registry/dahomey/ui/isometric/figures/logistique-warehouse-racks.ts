import type { Figure, Part } from "../types";

const upright = (x: number, y: number): Part => ({ kind: "box", at: [x, y, 0], size: [2.5, 2.5, 56], r: 0.8, inset: 0.5 });
const shelf = (z: number): Part => ({ kind: "box", at: [0, -2, z], size: [18, 66, 2.2], r: 0.8, inset: 0.5 });
const crate = (y: number, z: number, w: number, h: number, group?: string, accent = false): Part => ({
  kind: "box",
  at: [2, y, z],
  size: [14, w, h],
  r: 1,
  ...(group ? { group } : {}),
  ...(accent ? { tone: "accent" as const } : {}),
});

const figure: Figure = {
  slug: "logistique-warehouse-racks",
  title: "Rayonnages d'entrepôt",
  description: "Des rayonnages à trois niveaux remplis de cartons : le carton sous le pointeur sort de son étagère.",
  category: "logistique",
  tags: ["rayonnage", "étagère", "entrepôt", "stockage", "stock", "cartons", "picking"],
  pro: false,
  parts: [
    upright(0, -2),
    upright(0, 61.5),
    upright(15.5, -2),
    upright(15.5, 61.5),
    shelf(2),
    crate(1, 4.2, 18, 14),
    crate(21, 4.2, 20, 12, "a"),
    crate(43, 4.2, 16, 15),
    shelf(20),
    crate(1, 22.2, 14, 10),
    crate(17, 22.2, 24, 13, "b", true),
    crate(43, 22.2, 17, 11, "c"),
    shelf(38),
    crate(2, 40.2, 22, 12, "d"),
    crate(26, 40.2, 15, 9),
    crate(43, 40.2, 16, 13),
    shelf(54),
  ],
  groups: { a: { move: [11, 0, 0] }, b: { move: [12, 0, 0] }, c: { move: [11, 0, 0] }, d: { move: [11, 0, 0] } },
  mark: "b",
};

export default figure;
