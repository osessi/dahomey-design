import type { Figure, Part, Vec3 } from "../types";

// The bottle: radius along the height, swollen low, tapering to a short neck.
const bottle: [number, number][] = Array.from({ length: 12 }, (_, k) => {
  const z = (k / 11) * 44;
  const t = z / 44;
  return [z, 10.5 + 14 * Math.sin(Math.PI * Math.min(1, 0.3 + t * 0.85)) * (1 - t * 0.3)];
});

// Five stubby limbs on the neck; each throws out a long, nearly flat branch that forks.
const limbs = [115, 185, 255, 325, 35].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const at = (r: number, z: number, da = 0): Vec3 => [r * Math.cos(a + da), r * Math.sin(a + da), z];
  const reach = i === 4 ? 24 : 32;
  return { i, foot: at(6.5, 44), top: at(8.5, 53), mid: at(reach * 0.62, 56), tips: [at(reach, 59, -0.22), at(reach * 0.92, 62, 0.25)], depth: Math.cos(a) + Math.sin(a) };
});
const byDepth = [...limbs].sort((p, q) => p.depth - q.depth);

const crown: Part[] = byDepth.flatMap(({ foot, top, mid, tips }): Part[] => [
  { kind: "cyl", at: foot, radius: 4.2, top: 2.6, h: 9, inset: 0.6 },
  { kind: "line", points: [top, mid, tips[0]], strong: true },
  { kind: "line", points: [mid, tips[1]], strong: true },
]);

// The « pains de singe »: long fruits on strings that stay tied to their branch.
const hung = [0, 1, 3];
const fruits: Part[] = byDepth
  .filter(({ i }) => hung.includes(i))
  .flatMap(({ i, tips }): Part[] => {
    const t = tips[0];
    const id = `f${i}`;
    return [
      { kind: "line", points: [t, [t[0], t[1], t[2] - 9]], ends: [null, id] },
      { kind: "cyl", at: [t[0], t[1], t[2] - 15], radius: 2.2, top: 2.6, h: 6, inset: 0.5, group: id, tone: i === 1 ? "accent" : "base" },
    ];
  });

const figure: Figure = {
  slug: "baobab",
  title: "Baobab",
  description: "Un baobab au tronc massif en bouteille et à la couronne clairsemée : le fruit sous le pointeur se balance.",
  category: "afrique",
  tags: ["baobab", "arbre", "savane", "nature", "pain de singe", "sénégal", "bénin"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 40, h: 2 },
    { kind: "cyl", at: [0, 0, 0], radius: bottle[0][1], top: 10.5, h: 44, rings: bottle.slice(1, -1), inset: 1 },
    ...crown,
    ...fruits,
  ],
  groups: Object.fromEntries(hung.map((i) => [`f${i}`, { move: [3.5, -3.5, 1.5] }])),
  mark: "f1",
};

export default figure;
