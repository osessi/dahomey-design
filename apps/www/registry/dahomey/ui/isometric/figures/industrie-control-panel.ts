import type { Figure, Part, Vec3 } from "../types";

/** A point on the sloped desk, t = 0 at the front edge, 1 at the back. */
const on = (t: number, y: number, dz = 0): Vec3 => [26 - 18 * t, y, 18 + 10 * t + dz];
const button = (t: number, y: number, r: number, group?: string, accent = false): Part => {
  const [x, , z] = on(t, y);
  return { kind: "cyl", at: [x, y, z], radius: r, h: 2.2, inset: 0.5, ...(group ? { group } : {}), ...(accent ? { tone: "accent" as const } : {}) };
};
const lever = (y: number, group: string): Part[] => [
  { kind: "line", points: [on(0.55, y, 0), on(0.4, y, 8)], strong: true, group },
  { kind: "sphere", at: on(0.4, y, 9.5), radius: 2, group },
];

const figure: Figure = {
  slug: "industrie-control-panel",
  title: "Pupitre de commande",
  description: "Un pupitre de salle de contrôle : le bouton d'arrêt s'enfonce, les manettes basculent, l'écran s'avance.",
  category: "industrie",
  tags: ["pupitre", "commande", "salle de contrôle", "supervision", "bouton", "automate", "scada"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 28], size: [6, 56, 26], r: 1.5 },
    { kind: "panel", face: "x", at: 6, rect: [3, 31, 26, 50], r: 1, plate: true, group: "screen" },
    { kind: "line", points: [[6, 6, 36], [6, 11, 42], [6, 16, 38], [6, 22, 46]], strong: true, group: "screen" },
    { kind: "panel", face: "x", at: 6, rect: [30, 31, 53, 50], r: 1, plate: true },
    ...[35, 39, 43].map((z): Part => ({ kind: "line", points: [[6, 33, z], [6, 33 + (z - 31) * 1.2, z]] })),
    { kind: "extrude", axis: "y", from: 0, to: 56, profile: [[0, 0], [26, 0], [26, 18], [8, 28], [0, 28]], r: 1.5 },
    ...[8, 13, 18, 23].map((y): Part => button(0.75, y, 1.6)),
    button(0.3, 12, 4.2, "stop", true),
    ...lever(30, "l1"),
    ...lever(37, "l2"),
    ...[44, 49].map((y): Part => button(0.3, y, 2)),
    { kind: "dots", points: [on(0.75, 44, 0.3), on(0.75, 48, 0.3), on(0.75, 52, 0.3)], level: "on", size: 1.1 },
    { kind: "panel", face: "x", at: 26, rect: [6, 4, 50, 14], r: 1 },
  ],
  groups: { stop: { move: [0, 0, -1.8] }, l1: { move: [5, 0, -1] }, l2: { move: [5, 0, -1] }, screen: { move: [4, 0, 0] } },
  mark: "stop",
};

export default figure;
