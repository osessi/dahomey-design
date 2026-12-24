import type { Figure, Part } from "../types";

// A restaurant cover: the dish under its cloche, the fork on the left, the knife on the
// right and a glass behind.
const tine = (y: number): Part => ({ kind: "line", points: [[-16, y, 1], [-23, y, 1]], strong: true });

const figure: Figure = {
  slug: "serving-cloche",
  title: "Cloche de service",
  description: "Une assiette sous sa cloche, ses couverts et un verre : la cloche se lève sur le plat, le verre se remplit.",
  category: "commerce",
  tags: ["restaurant", "repas", "service", "réservation", "cuisine", "table", "gastronomie"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -46, -2], size: [60, 90, 2], r: 4 },
    { kind: "cyl", at: [-18, -36, 0], radius: 3.4, top: 5.5, h: 14, rings: [[1.5, 2], [3, 0.9], [6, 0.9], [8, 4.6]], inset: 0.4 },
    { kind: "cyl", at: [-18, -36, 8.5], radius: 4.4, top: 5.3, h: 3, inset: 0.3, group: "glass", tone: "accent" },
    { kind: "box", at: [-14, -32, 0], size: [28, 3, 0.8], r: 0.6, inset: 0.1 },
    { kind: "cyl", at: [0, 0, 0], radius: 22, top: 24, h: 2, inset: 1 },
    { kind: "cyl", at: [0, 0, 2], radius: 14, h: 0.6, inset: 0.6 },
    { kind: "cyl", at: [0, 0, 2], radius: 8, top: 2, h: 6, rings: [[2, 7], [4, 5]], inset: 0.6 },
    { kind: "cyl", at: [0, 0, 3], radius: 18, top: 2, h: 18, rings: [[4, 17], [8, 15], [12, 11.5], [15, 7.5]], inset: 1, group: "cloche" },
    { kind: "sphere", at: [0, 0, 23], radius: 2.4, group: "cloche", tone: "accent" },
    { kind: "box", at: [-16, 28, 0], size: [30, 3, 0.8], r: 0.6, inset: 0.1 },
    tine(28.4),
    tine(29.5),
    tine(30.6),
  ],
  groups: { cloche: { move: [0, 0, 14] }, glass: { move: [0, 0, 2.5] } },
  mark: "cloche",
};

export default figure;
