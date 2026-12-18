import type { Figure, Part, Vec3 } from "../types";

// Seven sheets dropped a little askew, and a graduation cap on top.
const N = 7;
const SW = 60;
const SD = 84;
const PITCH = 3.2;
const ANGLES = [-4, 3, -2, 5, -3, 2, -1];
const SHIFT = [[0, 0], [2, -1], [-1, 2], [1, 1], [-2, 0], [1, -2], [0, 1]];

const sheet = (i: number): Part[] => {
  const a = (ANGLES[i] * Math.PI) / 180;
  const [dx, dy] = SHIFT[i];
  const T = (u: number, v: number): [number, number] => [SW / 2 + dx + (u - SW / 2) * Math.cos(a) - (v - SD / 2) * Math.sin(a), SD / 2 + dy + (u - SW / 2) * Math.sin(a) + (v - SD / 2) * Math.cos(a)];
  const z = i * PITCH;
  const g = i >= 4 ? `s${i}` : undefined;
  const P = (u: number, v: number): Vec3 => [...T(u, v), z + 1.5];
  const top: Part[] =
    i === N - 1 || i >= 4
      ? [
          ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "line", points: [P(8, 18 + k * 7), P(k === 4 ? 34 : 52, 18 + k * 7)], group: g })),
          { kind: "line", points: [0, 1, 2, 3, 4, 5, 6].map((k) => P(8 + k * 2.4, 72 + (k % 2 ? -2.2 : 1.6) - k * 0.3)), group: g },
          { kind: "line", points: [0, 1, 2, 3, 4, 5, 6].map((k) => P(38 + k * 2.4, 72 + (k % 2 ? -2.2 : 1.6) - k * 0.3)), group: g },
        ]
      : [];
  return [{ kind: "slab", points: [T(0, 0), T(SW, 0), T(SW, SD), T(0, SD)], z, h: 1.4, r: 3, group: g }, ...top];
};

const CX = SW / 2;
const CY = SD / 2;
const ZC = N * PITCH;

const figure: Figure = {
  slug: "certificate-stack",
  title: "Toque sur la pile",
  description: "Une pile de feuilles posées de travers et une toque de diplômé : les feuilles du dessus se soulèvent avec la toque.",
  category: "education",
  tags: ["diplôme", "toque", "certificat", "apprentissage", "contrats", "réussite"],
  pro: false,
  parts: [
    ...Array.from({ length: N }, (_, i) => sheet(i)).flat(),
    { kind: "cyl", at: [CX, CY, ZC], radius: 14, h: 14, group: "cap" },
    { kind: "box", at: [CX - 23, CY - 23, ZC + 14], size: [46, 46, 1.8], r: 2, group: "cap", tone: "accent" },
    { kind: "dots", points: [[CX, CY, ZC + 15.8]], size: 1.6, group: "cap" },
    { kind: "line", points: [[CX, CY, ZC + 15.8], [CX + 21, CY - 21, ZC + 16.2], [CX + 22.5, CY - 21, ZC + 12]], strong: true, group: "cap" },
    { kind: "box", at: [CX + 21, CY - 22.6, ZC + 3.8], size: [3.2, 3.2, 8], r: 1.4, inset: 0.5, group: "cap" },
  ],
  groups: { s4: { move: [0, 0, 6] }, s5: { move: [0, 0, 10] }, s6: { move: [0, 0, 14] }, cap: { move: [0, 0, 20] } },
  mark: "cap",
  spread: 0.6,
};

export default figure;
