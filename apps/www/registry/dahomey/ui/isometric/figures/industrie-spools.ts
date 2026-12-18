import type { Figure, Part } from "../types";

const cone = (x: number, y: number, group: string, accent = false): Part[] => [
  { kind: "cyl", at: [x, y, 3], radius: 7.5, top: 3.5, h: 16, inset: 1, group, ...(accent ? { tone: "accent" as const } : {}) },
  { kind: "cyl", at: [x, y, 19], radius: 1.6, h: 3, inset: 0.4, group },
];
const yarn = (x: number, y: number, group: string): Part => ({ kind: "line", points: [[x, y, 22], [-4, 20, 46]], ends: [group, null] });

const figure: Figure = {
  slug: "industrie-spools",
  title: "Cantre de bobines",
  description: "Un cantre de bobines de fil qui alimente un guide : la bobine sous le pointeur se soulève, son fil suit.",
  category: "industrie",
  tags: ["bobine", "fil", "filature", "textile", "coton", "tissage", "cantre"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, 2, 0], size: [4, 4, 52], r: 1 },
    { kind: "box", at: [-6, 34, 0], size: [4, 4, 52], r: 1 },
    { kind: "box", at: [-6, 2, 46], size: [4, 36, 3], r: 1 },
    { kind: "cyl", at: [-4, 20, 44], radius: 2, h: 4, inset: 0.5 },
    { kind: "box", at: [0, 0, 0], size: [56, 40, 3], r: 2 },
    ...cone(10, 10, "a"),
    ...cone(30, 10, "b"),
    ...cone(10, 30, "c"),
    ...cone(48, 10, "d"),
    ...cone(30, 30, "e", true),
    ...cone(48, 30, "f"),
    yarn(10, 10, "a"),
    yarn(30, 10, "b"),
    yarn(48, 10, "d"),
    yarn(10, 30, "c"),
    yarn(30, 30, "e"),
    yarn(48, 30, "f"),
  ],
  groups: { a: { move: [0, 0, 7] }, b: { move: [0, 0, 7] }, c: { move: [0, 0, 7] }, d: { move: [0, 0, 7] }, e: { move: [0, 0, 8] }, f: { move: [0, 0, 7] } },
  mark: "e",
};

export default figure;
