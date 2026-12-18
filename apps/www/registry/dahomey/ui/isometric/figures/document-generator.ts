import type { Figure, Part, Vec3 } from "../types";

// The screen leans back; four sheets rise out of its top edge, fanned along x.
const UP: [number, number] = [-0.24, 0.97];
const OUT: [number, number] = [0.97, 0.24];
const at = (t: number, n: number): [number, number] => [3 + UP[0] * t + OUT[0] * n, 6 + UP[1] * t + OUT[1] * n];
const plate = (t0: number, t1: number, n0: number, n1: number): [number, number][] => [at(t0, n0), at(t0, n1), at(t1, n1), at(t1, n0)];

type Sheet = { x: number; t: number; n: number; lines: "rows" | "sign" | "grid" | "ticks"; g: string };
const SHEETS: Sheet[] = [
  { x: 2, t: 34, n: -9, lines: "grid", g: "s0" },
  { x: 64, t: 38, n: -9, lines: "ticks", g: "s3" },
  { x: 22, t: 48, n: -5, lines: "rows", g: "s1" },
  { x: 43, t: 43, n: -4.5, lines: "sign", g: "s2" },
];

const sheet = ({ x, t, n, lines, g }: Sheet): Part[] => {
  const w = 32;
  const h = 44;
  const P = (u: number, v: number): Vec3 => {
    const [y, z] = at(t + v, n + 0.8);
    return [x + u, y, z];
  };
  const marks: Part[] = [];
  if (lines === "rows") for (let k = 0; k < 6; k++) marks.push({ kind: "line", points: [P(6, h - 9 - k * 6), P(k === 5 ? 20 : 30, h - 9 - k * 6)], group: g });
  if (lines === "sign") {
    for (let k = 0; k < 3; k++) marks.push({ kind: "line", points: [P(6, h - 9 - k * 6), P(30, h - 9 - k * 6)], group: g });
    marks.push({ kind: "line", points: [P(5, 10), P(15, 10)], group: g }, { kind: "line", points: [P(21, 10), P(31, 10)], group: g });
  }
  if (lines === "grid") {
    for (let k = 0; k < 5; k++) marks.push({ kind: "line", points: [P(5, h - 8 - k * 7), P(31, h - 8 - k * 7)], group: g });
    marks.push({ kind: "line", points: [P(14, h - 8), P(14, h - 36)], group: g });
  }
  if (lines === "ticks")
    for (let k = 0; k < 4; k++) {
      const v = h - 10 - k * 8;
      marks.push({ kind: "line", closed: true, points: [P(5, v), P(9, v), P(9, v - 4), P(5, v - 4)], group: g });
      marks.push({ kind: "line", points: [P(13, v - 2), P(30, v - 2)], group: g });
    }
  return [{ kind: "extrude", axis: "x", from: x, to: x + w, profile: plate(t, t + h, n, n + 0.8), r: 1.2, group: g, tone: g === "s1" ? "accent" : "base" }, ...marks];
};

const figure: Figure = {
  slug: "document-generator",
  title: "Générateur de documents",
  description: "Un portable d'où sortent quatre documents prêts : celui sous le pointeur monte hors de l'écran.",
  category: "ia",
  tags: ["génération", "documents", "automatisation", "portable", "modèles", "rédaction"],
  pro: false,
  parts: [
    ...SHEETS.flatMap(sheet),
    { kind: "extrude", axis: "x", from: 2, to: 96, profile: [[at(0, -3)[0], 6], at(0, 0), at(58, 0), at(58, -3)], r: 2.5 },
    { kind: "line", closed: true, points: [[7, ...at(5, 0.2)], [91, ...at(5, 0.2)], [91, ...at(53, 0.2)], [7, ...at(53, 0.2)]] as Vec3[] },
    { kind: "box", at: [0, 3, 0], size: [98, 64, 6], r: 4 },
    { kind: "panel", face: "z", at: 6, rect: [7, 9, 91, 38], r: 2 },
    { kind: "panel", face: "z", at: 6, rect: [35, 44, 63, 61], r: 2 },
  ],
  groups: Object.fromEntries(SHEETS.map((s) => [s.g, { move: [0, UP[0] * 12, UP[1] * 12] as Vec3 }])),
  mark: "s1",
  spread: 0.3,
};

export default figure;
