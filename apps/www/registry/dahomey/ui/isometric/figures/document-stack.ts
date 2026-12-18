import type { Figure, Part, Vec3 } from "../types";

/** A rectangle turned by `deg` about its centre, as footprint points. */
function turned(cx: number, cy: number, w: number, d: number, deg: number): [number, number][] {
  const a = (deg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [cx + u * c - v * s, cy + u * s + v * c]);
}
const onSheet = (cx: number, cy: number, deg: number, u: number, v: number, z: number): Vec3 => {
  const a = (deg * Math.PI) / 180;
  return [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a), z];
};

const sheets = [
  { deg: -14, cx: -4, cy: 2 },
  { deg: -4, cx: 0, cy: 0 },
  { deg: 8, cx: 3, cy: -2 },
  { deg: 18, cx: 6, cy: -4 },
];

const figure: Figure = {
  slug: "document-stack",
  title: "Pile de documents",
  description: "Une pile de feuilles en éventail : celle sous le pointeur se soulève de la pile.",
  category: "fichiers",
  tags: ["documents", "feuilles", "papier", "pile", "contrat", "rapport", "pdf"],
  pro: false,
  parts: sheets.flatMap(({ deg, cx, cy }, i): Part[] => {
    const z = i * 4;
    const t = z + 1.4;
    const group = `d${i}`;
    return [
      { kind: "slab", points: turned(cx, cy, 44, 58, deg), z, h: 1.4, r: 1.5, group, tone: i === 3 ? "accent" : "base" },
      ...[-18, -11, -4, 3].map((v, k): Part => ({ kind: "line", points: [onSheet(cx, cy, deg, -15, v, t), onSheet(cx, cy, deg, k === 0 ? 4 : 15, v, t)], group, strong: k === 0 })),
      { kind: "panel", face: "z", at: t, rect: [cx - 15, cy + 10, cx - 3, cy + 20], r: 1, group },
    ];
  }),
  groups: Object.fromEntries(sheets.map((_, i) => [`d${i}`, { move: [0, 0, 7] }])),
  mark: "d3",
  spread: 0.2,
};

export default figure;
