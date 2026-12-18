import type { Figure, Part, Vec3 } from "../types";

/** A djembe: flared foot, goblet bowl, skin on a rim, and the lacing on its visible side. */
function drum(cx: number, cy: number, s: number, group: string): Part[] {
  const lacing: Vec3[] = [];
  for (let k = 0; k <= 8; k++) {
    const a = ((45 - 80 + k * 20) * Math.PI) / 180;
    const rim = k % 2 === 0;
    const R = rim ? 12 * s : 6.2 * s;
    lacing.push([cx + R * Math.cos(a), cy + R * Math.sin(a), rim ? 27.5 * s : 16 * s]);
  }
  return [
    { kind: "cyl", at: [cx, cy, 0], radius: 8.5 * s, top: 4.6 * s, h: 14 * s, inset: 0.8, group },
    { kind: "cyl", at: [cx, cy, 14 * s], radius: 4.6 * s, top: 12 * s, h: 14 * s, inset: 0.8, group },
    { kind: "line", points: lacing, group },
    { kind: "cyl", at: [cx, cy, 28 * s], radius: 12.8 * s, h: 2.6 * s, inset: 1.2, group, tone: "accent" },
  ];
}

const figure: Figure = {
  slug: "djembe",
  title: "Djembés",
  description: "Deux djembés sur une natte : celui sous le pointeur bondit comme sous la frappe.",
  category: "afrique",
  tags: ["djembé", "tambour", "musique", "percussion", "rythme", "fête", "afrique"],
  pro: false,
  parts: [
    { kind: "box", at: [-26, -22, -1.5], size: [70, 56, 1.5], r: 3 },
    ...drum(-6, -4, 1.15, "big"),
    ...drum(22, 18, 0.85, "small"),
  ],
  groups: { big: { move: [0, 0, 8] }, small: { move: [0, 0, 8] } },
  mark: "big",
};

export default figure;
