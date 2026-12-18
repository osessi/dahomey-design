import type { Figure, Part, Vec3 } from "../types";

const band: Vec3[] = Array.from({ length: 15 }, (_, k): Vec3 => {
  const a = (k / 14) * Math.PI;
  return [30, 4 + 11 * Math.cos(a), 6 + 13 * Math.sin(a)];
});

const figure: Figure = {
  slug: "industrie-hard-hat",
  title: "Casque et protections",
  description: "Un casque de chantier et un casque antibruit : chacun se soulève de l'établi au passage du pointeur.",
  category: "industrie",
  tags: ["casque", "sécurité", "epi", "chantier", "protection", "antibruit", "btp"],
  pro: false,
  parts: [
    { kind: "box", at: [-22, -20, -2], size: [68, 44, 2], r: 3 },
    { kind: "cyl", axis: "y", at: [30, -9, 6], radius: 6, h: 4, inset: 1, group: "muffs" },
    { kind: "line", points: band, strong: true, group: "muffs" },
    { kind: "cyl", axis: "y", at: [30, 13, 6], radius: 6, h: 4, inset: 1, group: "muffs" },
    { kind: "slab", points: Array.from({ length: 24 }, (_, k): [number, number] => {
      const a = (k / 24) * Math.PI * 2;
      return [2 + 17 * Math.cos(a), 13 * Math.sin(a)];
    }), z: 0, h: 1.6, r: 0.5, group: "hat" },
    { kind: "cyl", at: [0, 0, 1.6], radius: 12, top: 4, h: 13, rings: [[5, 11.6], [9, 9.6], [11.5, 7]], inset: 1, group: "hat", tone: "accent" },
    { kind: "line", points: Array.from({ length: 11 }, (_, k): Vec3 => {
      const a = (k / 10) * Math.PI;
      return [-11 * Math.cos(a) * 0.98, 0, 2 + 12.6 * Math.sin(a)];
    }), group: "hat" },
  ],
  groups: { hat: { move: [0, 0, 9] }, muffs: { move: [0, 0, 7] } },
  mark: "hat",
};

export default figure;
