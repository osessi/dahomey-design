import type { Figure, Part, Vec3 } from "../types";

// A tablet lying flat, one strip per attendee; signed strips carry a scribble.
const SCRIBBLE = [0.1, 0.85, 0.55, -0.55, -0.15, 0.15, 0.6, -0.35, 0.4, -0.2, 0.7, 0.1];
const sign = (y: number, z: number, part = 1): Vec3[] =>
  SCRIBBLE.slice(0, Math.max(3, Math.round(SCRIBBLE.length * part))).map((v, k): Vec3 => [80 + k * 4.4, y + 8 + v * 4, z]);

const strip = (i: number, signed: number, g?: string): Part[] => {
  const y = 18 + i * 20;
  const z = 7.4;
  return [
    { kind: "box", at: [12, y, 6], size: [126, 16, 1.4], r: 3, inset: 0.5, group: g, tone: g === "r3" ? "accent" : "base" },
    { kind: "line", points: [[20, y + 6, z + 0.1], [52, y + 6, z + 0.1]], group: g },
    { kind: "line", points: [[20, y + 10.5, z + 0.1], [40, y + 10.5, z + 0.1]], group: g },
    { kind: "panel", face: "z", at: z, rect: [74, y + 3, 134, y + 13], r: 2, group: g },
    ...(signed > 0 ? [{ kind: "line", points: sign(y, z + 0.2, signed), strong: true, group: g } as Part] : []),
  ];
};

const SIGNED = [1, 1, 1, 0.5, 0, 0, 0];

const figure: Figure = {
  slug: "attendance-sheet",
  title: "Feuille de présence",
  description: "Une feuille de présence sur une tablette : la ligne sous le pointeur se soulève, prête à être signée.",
  category: "bureau",
  tags: ["présence", "émargement", "tablette", "signature", "liste", "session"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [150, 166, 6], r: 9 },
    { kind: "panel", face: "z", at: 6, rect: [6, 6, 144, 160], r: 6 },
    { kind: "dots", points: [[75, 3, 6]], size: 1.2 },
    ...SIGNED.flatMap((s, i) => strip(i, s, i >= 2 && i <= 5 ? `r${i}` : undefined)),
  ],
  groups: { r2: { move: [0, 0, 5] }, r3: { move: [0, 0, 9] }, r4: { move: [0, 0, 9] }, r5: { move: [0, 0, 9] } },
  mark: "r3",
  spread: 0.3,
};

export default figure;
