import type { Figure, Part, Vec3 } from "../types";

// A barber's chair on its pump column, facing +x, and the striped pole beside it.
const POLE: Vec3 = [-8, 52, 4];
// Front half of a helix on the pole (the half that faces the viewer), one run per stripe.
const stripe = (turn: number): Part => {
  const points: Vec3[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = (-30 + i * 15) * (Math.PI / 180);
    points.push([POLE[0] + 3.6 * Math.cos(a), POLE[1] + 3.6 * Math.sin(a), POLE[2] + 4 + turn * 7 + i * 0.9]);
  }
  return { kind: "line", points, strong: true, group: "pole", tone: "accent" };
};

const figure: Figure = {
  slug: "barber-chair",
  title: "Fauteuil de barbier",
  description: "Un fauteuil de coiffeur sur sa colonne et l'enseigne à rayures : le fauteuil monte sur sa pompe, l'enseigne tourne.",
  category: "commerce",
  tags: ["coiffeur", "barbier", "salon de coiffure", "fauteuil", "coupe", "beauté", "enseigne"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -10, -2], size: [74, 74, 2], r: 4 },
    { kind: "cyl", at: [20, 20, 0], radius: 14, top: 13, h: 2.5, inset: 0.6 },
    { kind: "cyl", at: [20, 20, 2.5], radius: 3.5, h: 9, inset: 0.4 },
    { kind: "box", at: [4, 6, 20], size: [7, 28, 26], r: 3, group: "chair" },
    { kind: "box", at: [5, 13, 46], size: [5, 14, 7], r: 2.5, group: "chair" },
    { kind: "box", at: [8, 4, 11.5], size: [28, 32, 3], r: 1.5, group: "chair" },
    { kind: "box", at: [8, 6, 14.5], size: [27, 28, 7], r: 3, group: "chair", tone: "accent" },
    { kind: "box", at: [10, 3, 21.5], size: [24, 4, 4], r: 1.8, group: "chair" },
    { kind: "box", at: [10, 33, 21.5], size: [24, 4, 4], r: 1.8, group: "chair" },
    { kind: "line", points: [[35, 14, 12], [41, 14, 6]], strong: true, group: "chair" },
    { kind: "line", points: [[35, 26, 12], [41, 26, 6]], strong: true, group: "chair" },
    { kind: "box", at: [39, 10, 4], size: [7, 20, 2], r: 1, inset: 0.3, group: "chair" },
    { kind: "cyl", at: [POLE[0], POLE[1], 0], radius: 5, h: 4, inset: 0.5 },
    { kind: "cyl", at: POLE, radius: 3.6, h: 36, inset: 0.4 },
    ...[0, 1, 2, 3].map(stripe),
    { kind: "cyl", at: [POLE[0], POLE[1], 40], radius: 4.6, h: 2, inset: 0.4 },
    { kind: "sphere", at: [POLE[0], POLE[1], 45], radius: 3.4, group: "pole" },
  ],
  groups: { chair: { move: [0, 0, 7] }, pole: { move: [0, 0, 4] } },
  mark: "chair",
};

export default figure;
