import type { Figure, Part } from "../types";

/** A paper bag with two rope handles. */
function bag(x: number, y: number, w: number, d: number, h: number, tone: "base" | "accent"): Part[] {
  const handle = (hx: number): Part => ({ kind: "line", points: [[hx, y + d * 0.25, h], [hx, y + d * 0.3, h + 8], [hx, y + d * 0.7, h + 8], [hx, y + d * 0.75, h]], strong: true });
  return [
    handle(x + w * 0.3),
    { kind: "box", at: [x, y, 0], size: [w, d, h], r: 1.5, tone },
    { kind: "panel", face: "z", at: h, rect: [x + 2, y + 2, x + w - 2, y + d - 2], r: 1, plate: true },
  ];
}

const figure: Figure = {
  slug: "shopping-bag",
  title: "Sacs de courses",
  description: "Deux sacs de courses : l'article sous le pointeur sort du sac.",
  category: "commerce",
  tags: ["courses", "sac", "achat", "boutique", "panier", "shopping", "e-commerce"],
  pro: false,
  parts: [
    ...bag(0, 0, 32, 24, 38, "base"),
    { kind: "box", at: [6, 5, 38], size: [6, 6, 16], r: 1.5, group: "bread" },
    { kind: "sphere", at: [20, 14, 41], radius: 5, group: "fruit", tone: "accent" },
    ...bag(36, 22, 22, 18, 26, "accent"),
    { kind: "box", at: [41, 26, 26], size: [10, 8, 9], r: 1.5, group: "box" },
  ],
  groups: { bread: { move: [0, 0, 10] }, fruit: { move: [0, 0, 10] }, box: { move: [0, 0, 10] } },
  mark: "fruit",
};

export default figure;
