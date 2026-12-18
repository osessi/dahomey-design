import type { Figure, Part } from "../types";

// A campfire: a ring of stones, crossed logs, flames, and a pot hung from a tripod.
const stones: Part[] = Array.from({ length: 10 }, (_, k): Part => {
  const a = (k / 10) * Math.PI * 2 + 0.3;
  return { kind: "sphere", at: [15 * Math.cos(a), 15 * Math.sin(a), 2], radius: 3.4 };
}).sort((p, q) => {
  const a = (p as { at: number[] }).at;
  const b = (q as { at: number[] }).at;
  return a[0] + a[1] - (b[0] + b[1]);
});

const figure: Figure = {
  slug: "nature-campfire",
  title: "Feu de camp",
  description: "Un feu de camp cerné de pierres, sa marmite au trépied : les flammes montent, la marmite se soulève.",
  category: "nature",
  tags: ["feu de camp", "camping", "bivouac", "flamme", "bois", "nature", "veillée"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 32, h: 2 },
    ...stones.slice(0, 5),
    { kind: "cyl", axis: "x", at: [-10, -3, 3], radius: 2.6, h: 20, inset: 0.4 },
    { kind: "cyl", axis: "y", at: [-3, -10, 6], radius: 2.6, h: 20, inset: 0.4 },
    { kind: "cyl", at: [0, 0, 6], radius: 7, top: 0.4, h: 16, rings: [[4, 6.4]], inset: 0.4, group: "flame", tone: "accent" },
    { kind: "cyl", at: [3, 3, 6], radius: 3.4, top: 0.3, h: 10, inset: 0.3, group: "flame" },
    { kind: "line", points: [[-16, -12, 0], [0, 0, 40]], strong: true },
    { kind: "line", points: [[18, -10, 0], [0, 0, 40]], strong: true },
    { kind: "line", points: [[0, 0, 40], [0, 0, 34]], ends: [null, "pot"] },
    { kind: "cyl", at: [0, 0, 24], radius: 6, top: 7, h: 9, rings: [[4, 7.4]], inset: 0.6, group: "pot" },
    ...stones.slice(5),
    { kind: "line", points: [[-4, 20, 0], [0, 0, 40]], strong: true },
  ],
  groups: { flame: { move: [0, 0, 4] }, pot: { move: [0, 0, 5] } },
  mark: "flame",
};

export default figure;
