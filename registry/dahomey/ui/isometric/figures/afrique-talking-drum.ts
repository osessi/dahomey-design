import type { Figure, Part, Vec3 } from "../types";

/** The hourglass drum on its side along y, with the tension cords on its visible side. */
function drum(g: string): Part[] {
  const cords: Part[] = [];
  for (let k = 0; k < 7; k++) {
    const a = ((-30 + k * 22) * Math.PI) / 180;
    const p = (y: number, R: number): Vec3 => [R * Math.cos(a), y, 14 + R * Math.sin(a)];
    cords.push({ kind: "line", points: [p(0, 10.5), p(20, 5.2), p(40, 10.5)], group: g });
  }
  return [
    { kind: "cyl", axis: "y", at: [0, 0, 14], radius: 10, top: 5, h: 20, inset: 0.6, group: g },
    { kind: "cyl", axis: "y", at: [0, 20, 14], radius: 5, top: 10, h: 20, inset: 0.6, group: g, tone: "accent" },
    ...cords,
  ];
}

const figure: Figure = {
  slug: "afrique-talking-drum",
  title: "Tambour d'aisselle",
  description: "Un tambour d'aisselle en sablier, ses cordes de tension et sa baguette courbe : le tambour se soulève, la baguette frappe.",
  category: "afrique",
  tags: ["tambour d'aisselle", "tambour parlant", "dùndún", "musique", "percussion", "yoruba", "bénin"],
  pro: false,
  parts: [
    { kind: "box", at: [-20, -10, -1.5], size: [50, 64, 1.5], r: 3 },
    { kind: "box", at: [-10, 4, 0], size: [20, 32, 3], r: 2 },
    ...drum("drum"),
    { kind: "line", points: [[26, 22, 0.5], [28, 32, 1], [26, 42, 4], [20, 47, 9]], strong: true, group: "stick" },
    { kind: "dots", points: [[20, 47, 9]], size: 2.2, group: "stick" },
  ],
  groups: { drum: { move: [0, 0, 6] }, stick: { move: [-6, 0, 10] } },
  mark: "drum",
};

export default figure;
