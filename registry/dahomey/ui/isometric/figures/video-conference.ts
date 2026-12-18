import type { Figure, Part, Vec3 } from "../types";

// The screen leans back: t runs up its face, n out of it toward the viewer.
const UP: [number, number] = [-0.181, 0.983];
const OUT: [number, number] = [0.983, 0.181];
const S = (x: number, t: number, n = 0): Vec3 => [x, 3 + UP[0] * t + OUT[0] * n, 6 + UP[1] * t + OUT[1] * n];
const LIFT = 10;

const tile = (x0: number, t0: number, i: number): Part[] => {
  const g = `t${i}`;
  const x1 = x0 + 30;
  const t1 = t0 + 27;
  const mid = x0 + 15;
  const head: Vec3[] = [];
  for (let k = 0; k <= 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    head.push(S(mid + 4.2 * Math.cos(a), t0 + 16 + 4.2 * Math.sin(a), 1.6));
  }
  const shoulders: Vec3[] = [];
  for (let k = 0; k <= 10; k++) {
    const a = Math.PI * (k / 10);
    shoulders.push(S(mid - 8.5 * Math.cos(a), t0 + 3 + 6.5 * Math.sin(a), 1.6));
  }
  return [
    {
      kind: "extrude",
      axis: "x",
      from: x0,
      to: x1,
      profile: [[S(0, t0, 0.2)[1], S(0, t0, 0.2)[2]], [S(0, t0, 1.4)[1], S(0, t0, 1.4)[2]], [S(0, t1, 1.4)[1], S(0, t1, 1.4)[2]], [S(0, t1, 0.2)[1], S(0, t1, 0.2)[2]]],
      r: 1.6,
      group: g,
      tone: i === 1 ? "accent" : "base",
    },
    { kind: "line", points: head, group: g },
    { kind: "line", points: shoulders, group: g },
  ];
};

const figure: Figure = {
  slug: "video-conference",
  title: "Visioconférence",
  description: "Un portable ouvert sur une grille de six participants : la vignette sous le pointeur s'avance hors de l'écran.",
  category: "communication",
  tags: ["visioconférence", "réunion", "classe virtuelle", "vidéo", "participants", "portable"],
  pro: false,
  parts: [
    { kind: "extrude", axis: "x", from: 0, to: 112, profile: [[S(0, 0)[1] - 3, 6], [S(0, 0)[1], 6], [S(0, 78)[1], S(0, 78)[2]], [S(0, 78)[1] - 3, S(0, 78)[2] - 0.6]], r: 2.5 },
    { kind: "dots", points: [S(56, 74, 0.2)], size: 1.3 },
    ...tile(7, 37, 0),
    ...tile(41, 37, 1),
    ...tile(75, 37, 2),
    ...tile(7, 6, 3),
    ...tile(41, 6, 4),
    ...tile(75, 6, 5),
    { kind: "box", at: [0, 3, 0], size: [112, 78, 6], r: 4 },
    { kind: "panel", face: "z", at: 6, rect: [8, 10, 104, 46], r: 2 },
    { kind: "panel", face: "z", at: 6, rect: [40, 54, 72, 74], r: 2 },
  ],
  groups: Object.fromEntries([0, 1, 2, 3, 4, 5].map((i) => [`t${i}`, { move: [0, OUT[0] * LIFT, OUT[1] * LIFT] as Vec3 }])),
  mark: "t1",
  spread: 0.2,
};

export default figure;
