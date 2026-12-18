import type { Figure, Part } from "../types";

/** A folder standing on its edge, facing the viewer, with its tab on top. */
function folder(x: number, y: number, g: string | undefined, tone: "base" | "accent", s = 1): Part[] {
  return [
    { kind: "box", at: [x, y + 2 * s, 18 * s], size: [4, 9 * s, 3.5 * s], r: 1.2, group: g, tone },
    { kind: "box", at: [x, y, 0], size: [4, 24 * s, 19 * s], r: 1.8, group: g, tone },
    { kind: "panel", face: "x", at: x + 4, rect: [y + 3 * s, 4, y + 21 * s, 15 * s], r: 1.2, group: g },
  ];
}

const kids: [number, string][] = [
  [-16, "f0"],
  [14, "f1"],
  [44, "f2"],
];

const figure: Figure = {
  slug: "fichiers-folder-tree",
  title: "Arborescence de dossiers",
  description: "Un dossier racine et ses sous-dossiers reliés : le sous-dossier sous le pointeur monte, sa liaison suit.",
  category: "fichiers",
  tags: ["arborescence", "dossiers", "hiérarchie", "explorateur", "structure", "répertoire"],
  pro: false,
  parts: [
    { kind: "box", at: [-8, -24, -2], size: [62, 100, 2], r: 4 },
    ...folder(0, 10, undefined, "base", 1.3),
    { kind: "line", points: [[4, 26, 0], [22, 26, 0]], strong: true },
    { kind: "line", points: [[22, -4, 0], [22, 56, 0]], strong: true },
    ...kids.map(([y]): Part => ({ kind: "line", points: [[22, y + 12, 0], [36, y + 12, 0]], strong: true })),
    ...kids.flatMap(([y, g], i) => folder(36, y, g, i === 1 ? "accent" : "base")),
  ],
  groups: Object.fromEntries(kids.map(([, g]) => [g, { move: [0, 0, 10] }])),
  mark: "f1",
};

export default figure;
