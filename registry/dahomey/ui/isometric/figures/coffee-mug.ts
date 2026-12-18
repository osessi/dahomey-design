import type { Figure, Part, Vec3 } from "../types";

const steam = (dx: number, dy: number): Part => ({
  kind: "line",
  points: Array.from({ length: 9 }, (_, k): Vec3 => [dx + 2 * Math.sin(k * 0.9), dy - 2 * Math.sin(k * 0.9), 28 + k * 2]),
  group: "steam",
});

const figure: Figure = {
  slug: "coffee-mug",
  title: "Tasse de café",
  description: "Une tasse de café fumante sur sa soucoupe : au passage du pointeur, la vapeur s'élève.",
  category: "bureau",
  tags: ["café", "tasse", "pause", "bureau", "boisson", "matin", "thé"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 20, top: 21, h: 2.5, inset: 1.6 },
    { kind: "cyl", at: [0, 0, 2.5], radius: 11, top: 12.5, h: 20, inset: 1.4 },
    { kind: "cyl", at: [0, 0, 19.5], radius: 10.6, h: 0.5, inset: 0.4, tone: "accent" },
    { kind: "line", points: [[12.2, 0, 18], [18, 0, 17.5], [19.5, 0, 13], [18, 0, 8.5], [11.6, 0, 7]], strong: true },
    steam(-3, -1),
    steam(3, 2),
  ],
  groups: { steam: { move: [0, 0, 8] } },
};

export default figure;
