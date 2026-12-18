import type { Figure, Part, Vec3 } from "../types";

// The Fa chain: eight half-seeds on a cord, lying open in a V on the mat.
const seeds = (side: 1 | -1): Vec3[] => Array.from({ length: 4 }, (_, k) => [18 + k * 6, 14 + side * (4 + k * 3.5), 1.6]);
const chain: Part[] = [
  { kind: "line", points: [...seeds(1).reverse(), [14, 14, 1.6], ...seeds(-1)], strong: true, group: "chain" },
  ...[...seeds(1), ...seeds(-1)].map((p, i): Part => ({ kind: "cyl", at: p, radius: 2, h: 1.2, inset: 0.4, group: "chain", tone: i === 3 ? "accent" : "base" })),
];

// The tray's carved border, as a ring of small blocks.
const border: Part[] = Array.from({ length: 16 }, (_, k) => {
  const a = (k / 16) * Math.PI * 2;
  return { kind: "dots", points: [[-14 + 19.5 * Math.cos(a), -6 + 19.5 * Math.sin(a), 4]], level: "off", size: 1.4 } as Part;
});

const figure: Figure = {
  slug: "afrique-fa-tray",
  title: "Plateau de Fa",
  description: "Le plateau de Fa, sa poudre tracée, la chaîne de divination et la coupe des noix : la chaîne ou la coupe se soulève.",
  category: "afrique",
  tags: ["fa", "ifa", "divination", "plateau", "fon", "bénin", "patrimoine"],
  pro: false,
  parts: [
    { kind: "box", at: [-40, -32, -1.5], size: [84, 70, 1.5], r: 4 },
    { kind: "cyl", at: [-14, -6, 0], radius: 22, h: 4, inset: 1 },
    { kind: "panel", face: "z", at: 4, rect: [-31, -23, 3, 11], r: 17, plate: true },
    ...border,
    { kind: "line", points: [[-20, -14, 4.1], [-20, -6, 4.1]], strong: true },
    { kind: "line", points: [[-16, -14, 4.1], [-16, -6, 4.1]], strong: true },
    { kind: "line", points: [[-12, -14, 4.1], [-12, -10, 4.1]], strong: true },
    { kind: "line", points: [[-12, -8, 4.1], [-12, -6, 4.1]], strong: true },
    { kind: "line", points: [[-8, -14, 4.1], [-8, -6, 4.1]], strong: true },
    { kind: "cyl", at: [-24, 26, 0], radius: 5, top: 7, h: 4, inset: 0.6, group: "bowl" },
    { kind: "cyl", at: [-24, 26, 4], radius: 9, top: 10, h: 6, inset: 0.8, group: "bowl" },
    { kind: "dots", points: [[-27, 24, 10.5], [-23, 23, 10.5], [-21, 27, 10.5], [-25, 28, 10.5], [-24, 25.5, 11.5]], size: 1.6, group: "bowl" },
    ...chain,
  ],
  groups: { chain: { move: [0, 0, 6] }, bowl: { move: [0, 0, 6] } },
  mark: "chain",
};

export default figure;
