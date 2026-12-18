import type { Figure, Part } from "../types";

// A tontine: six members' piles around a calabash bowl on a woven mat; this turn's pile joins the bowl.
const PILES = [0, 1, 2, 3, 4, 5].map((k) => {
  const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
  return { id: `p${k}`, x: 40 * Math.cos(a), y: 40 * Math.sin(a), n: 2 + (k % 3), d: Math.cos(a) + Math.sin(a) };
});

const pile = (p: (typeof PILES)[number]): Part[] =>
  Array.from({ length: p.n }, (_, i): Part => ({ kind: "cyl", at: [p.x, p.y, 3 + i * 2.6], radius: 6, h: 2.4, inset: 0.6, group: p.id, tone: p.id === "p1" && i === p.n - 1 ? "accent" : "base" }));

const figure: Figure = {
  slug: "finance-tontine",
  title: "Tontine",
  description: "Une tontine : les mises des membres autour d'une calebasse sur une natte, la mise du tour saute dans la calebasse.",
  category: "finance",
  tags: ["tontine", "épargne", "groupe", "solidarité", "cotisation", "afrique"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 56, h: 3, inset: 2 },
    ...[20, 34, 48].map((r): Part => ({ kind: "line", closed: true, points: Array.from({ length: 48 }, (_, k): [number, number, number] => [r * Math.cos((k / 48) * Math.PI * 2), r * Math.sin((k / 48) * Math.PI * 2), 3.05]) })),
    ...PILES.filter((p) => p.d < 0).sort((a, b) => a.d - b.d).flatMap(pile),
    { kind: "cyl", at: [0, 0, 3], radius: 10, top: 18, h: 6 },
    { kind: "cyl", at: [0, 0, 9], radius: 18, top: 16, h: 6, inset: 1.6 },
    { kind: "panel", face: "z", at: 15, rect: [-14.4, -14.4, 14.4, 14.4], r: 14.4, plate: true },
    { kind: "dots", points: [[-4, -3, 15], [3, -5, 15], [5, 3, 15], [-2, 4, 15]], size: 1.8 },
    ...PILES.filter((p) => p.d >= 0).sort((a, b) => a.d - b.d).flatMap(pile),
  ],
  groups: Object.fromEntries(PILES.map((p) => [p.id, { move: [-p.x * 0.55, -p.y * 0.55, 16] }])),
  mark: "p1",
};

export default figure;
