import type { Figure, Part } from "../types";

/** A flat gear: the teeth behind the disc are painted first, the teeth in front after it. */
const gear = (cx: number, cy: number, R: number, n: number, group: string, accent = false, phase = 0): Part[] => {
  const h = 5;
  const z = 3;
  const tone = accent ? { tone: "accent" as const } : {};
  const tooth = (a: number): Part => {
    const c = Math.cos(a);
    const s = Math.sin(a);
    const p = (r: number, w: number): [number, number] => [cx + r * c - w * s, cy + r * s + w * c];
    return { kind: "slab", points: [p(R - 1, -2), p(R + 3.2, -1.2), p(R + 3.2, 1.2), p(R - 1, 2)], z, h, r: 0.4, group, ...tone };
  };
  const angles = Array.from({ length: n }, (_, k) => phase + (k / n) * Math.PI * 2);
  const depth = (a: number) => Math.cos(a) + Math.sin(a);
  return [
    ...angles.filter((a) => depth(a) < 0).map(tooth),
    { kind: "cyl", at: [cx, cy, z], radius: R, h, inset: 1, group, ...tone },
    ...angles.filter((a) => depth(a) >= 0).map(tooth),
    { kind: "cyl", at: [cx, cy, z + h], radius: R * 0.35, h: 1.5, inset: 0.6, group },
    { kind: "panel", face: "z", at: z + h + 1.5, rect: [cx - 1.8, cy - 1.8, cx + 1.8, cy + 1.8], r: 1.8, group },
  ];
};

const figure: Figure = {
  slug: "industrie-gears",
  title: "Engrenages",
  description: "Trois engrenages en prise sur leur platine : la roue sous le pointeur se soulève de son axe.",
  category: "industrie",
  tags: ["engrenage", "roue dentée", "mécanique", "transmission", "rouage", "réglage"],
  pro: false,
  parts: [
    { kind: "box", at: [-26, -26, 0], size: [70, 72, 3], r: 3 },
    ...gear(0, 0, 16, 14, "a", true),
    ...gear(27, 11, 9, 8, "b", false, 0.2),
    ...gear(22, 32, 6.5, 6, "c", false, 0.4),
  ],
  groups: { a: { move: [0, 0, 8] }, b: { move: [0, 0, 8] }, c: { move: [0, 0, 8] } },
  mark: "a",
};

export default figure;
