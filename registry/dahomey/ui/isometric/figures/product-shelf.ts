import type { Figure, Part } from "../types";

const WIDTHS = [22, 26, 20, 30, 24, 26];
const HEIGHTS = [44, 36, 52, 40, 48, 34];
const X = WIDTHS.map((_, i) => WIDTHS.slice(0, i).reduce((a, b) => a + b + 4, 4));

const box = (i: number): Part[] => {
  const x = X[i];
  const w = WIDTHS[i];
  const h = HEIGHTS[i];
  const g = `b${i}`;
  return [
    { kind: "box", at: [x, 6, 4], size: [w, 30, h - 4], r: 2, group: g, tone: i === 2 ? "accent" : "base" },
    { kind: "box", at: [x - 0.8, 5.2, h], size: [w + 1.6, 31.6, 4], r: 2, group: g },
    { kind: "panel", face: "y", at: 36, rect: [x + 4, h - 16, x + w - 4, h - 8], r: 1.2, group: g },
    { kind: "dots", points: [0, 1, 2, 3].slice(0, 2 + (i % 3)).map((k) => [x + 5 + k * 3, 36, h - 21]), size: 1, group: g },
  ];
};

const figure: Figure = {
  slug: "product-shelf",
  title: "Étagère de boîtes",
  description: "Une étagère murale chargée de six boîtes étiquetées : la boîte sous le pointeur glisse en avant.",
  category: "commerce",
  tags: ["étagère", "catalogue", "boîtes", "produits", "rayon", "stock"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -3, -4], size: [180, 3, 68], r: 1.5 },
    { kind: "box", at: [-6, 0, -4], size: [180, 44, 4], r: 2 },
    ...WIDTHS.flatMap((_, i) => box(i)),
  ],
  groups: { b0: { move: [0, 18, 0] }, b1: { move: [0, 18, 0] }, b2: { move: [0, 18, 0] }, b3: { move: [0, 18, 0] }, b4: { move: [0, 18, 0] }, b5: { move: [0, 18, 0] } },
  mark: "b2",
  spread: 0.25,
};

export default figure;
