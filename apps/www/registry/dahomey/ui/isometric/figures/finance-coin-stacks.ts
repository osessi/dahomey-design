import type { Figure, Part } from "../types";

// Five stacks of coins growing toward the far corner, and one coin standing in front.
const COUNTS = [3, 5, 7, 9, 12];
const T = 2.6;

const stack = (n: number, k: number): Part[] => {
  const y = -k * 22;
  const coins: Part[] = Array.from({ length: n - 1 }, (_, i): Part => ({ kind: "cyl", at: [0, y, i * (T + 0.3)], radius: 9, h: T, inset: 1 }));
  return [...coins, { kind: "cyl", at: [0, y, (n - 1) * (T + 0.3)], radius: 9, h: T, inset: 1, group: `s${k}`, tone: k === 4 ? "accent" : "base" }, { kind: "cyl", at: [0, y, (n - 1) * (T + 0.3) + T], radius: 5, h: 0.4, inset: 0.6, group: `s${k}` }];
};

const figure: Figure = {
  slug: "finance-coin-stacks",
  title: "Piles de pièces",
  description: "Cinq piles de pièces qui montent vers le fond : la pièce du dessus de la pile choisie se soulève.",
  category: "finance",
  tags: ["pièces", "épargne", "croissance", "monnaie", "économies", "argent"],
  pro: false,
  parts: [
    { kind: "box", at: [-16, -104, -3], size: [32, 120, 3], r: 4 },
    ...COUNTS.map((n, k) => stack(n, k)).reverse().flat(),
  ],
  groups: Object.fromEntries(COUNTS.map((_, k) => [`s${k}`, { move: [0, 0, 9] }])),
  mark: "s4",
  spread: 0.2,
};

export default figure;
