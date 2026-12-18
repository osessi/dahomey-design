import type { Figure, Part, Vec3 } from "../types";

// The pulse trace on the screen, in the plane of the screen (x = 7), running along -y.
const trace: Vec3[] = [
  [7.2, 22, 40],
  [7.2, 12, 40],
  [7.2, 9, 44],
  [7.2, 6, 32],
  [7.2, 2, 52],
  [7.2, -1, 36],
  [7.2, -4, 40],
  [7.2, -20, 40],
];

const figure: Figure = {
  slug: "sante-heart-monitor",
  title: "Moniteur cardiaque",
  description: "Un moniteur de chevet sur son pied à roulettes : le tracé du pouls bat, les câbles des capteurs se tendent.",
  category: "sante",
  tags: ["moniteur", "électrocardiogramme", "pouls", "cœur", "réanimation", "santé", "hôpital"],
  pro: false,
  parts: [
    { kind: "box", at: [-26, -30, -2], size: [52, 60, 2], r: 4 },
    ...[0, 120, 240].map((deg): Part => {
      const a = (deg * Math.PI) / 180;
      return { kind: "line", points: [[0, 0, 4], [16 * Math.cos(a), 16 * Math.sin(a), 2]], strong: true };
    }),
    { kind: "cyl", at: [0, 0, 2], radius: 1.4, h: 24, inset: 0.3 },
    { kind: "box", at: [-8, -26, 26], size: [14, 52, 34], r: 3 },
    { kind: "panel", face: "x", at: 6, rect: [-23, 29, 23, 57], r: 2, plate: true },
    { kind: "line", points: trace, strong: true, group: "pulse", tone: "accent" },
    { kind: "dots", points: [[6.2, -18, 52], [6.2, -14, 52], [6.2, -10, 52]], level: "off", size: 1.2 },
    { kind: "dots", points: [[6.2, 20, 31]], level: "on", size: 1.6, group: "pulse" },
    { kind: "box", at: [6, -22, 27], size: [2, 8, 1.5], r: 0.4, inset: 0.2 },
    { kind: "line", points: [[4, 26, 34], [10, 30, 20]], ends: [null, "lead"] },
    { kind: "line", points: [[4, 26, 30], [16, 26, 14]], ends: [null, "lead"] },
    { kind: "cyl", at: [12, 30, 14], radius: 2.6, h: 1.4, inset: 0.3, group: "lead" },
    { kind: "cyl", at: [18, 24, 10], radius: 2.6, h: 1.4, inset: 0.3, group: "lead" },
  ],
  groups: { pulse: { move: [0, 0, 3] }, lead: { move: [4, 4, 4] } },
  mark: "pulse",
};

export default figure;
