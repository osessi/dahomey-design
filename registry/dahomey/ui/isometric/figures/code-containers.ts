import type { Figure, Part } from "../types";

/** A shipping container lying along x: ribbed long side (+y), doors on its end (+x). */
function container(x: number, y: number, z: number, id: string, lit: boolean): Part[] {
  const L = 44;
  const W = 16;
  const H = 15;
  return [
    { kind: "box", at: [x, y, z], size: [L, W, H], r: 1.2, group: id, tone: lit ? "accent" : "base" },
    ...[6, 10, 14, 18, 22, 26, 30, 34, 38].map((u): Part => ({ kind: "line", points: [[x + u, y + W, z + 2], [x + u, y + W, z + H - 2]], group: id })),
    { kind: "panel", face: "x", at: x + L, rect: [y + 1.5, z + 1.5, y + W - 1.5, z + H - 1.5], r: 0.8, group: id },
    { kind: "line", points: [[x + L, y + W / 2, z + 1.5], [x + L, y + W / 2, z + H - 1.5]], group: id },
    { kind: "line", points: [[x + L, y + 4.5, z + 4], [x + L, y + 4.5, z + H - 4]], group: id, strong: true },
    { kind: "line", points: [[x + L, y + W - 4.5, z + 4], [x + L, y + W - 4.5, z + H - 4]], group: id, strong: true },
  ];
}

const figure: Figure = {
  slug: "code-containers",
  title: "Conteneurs",
  description: "Des conteneurs empilés comme des services isolés : celui sous le pointeur glisse ou se soulève de la pile.",
  category: "code",
  tags: ["conteneur", "docker", "isolation", "déploiement", "image", "devops"],
  pro: false,
  parts: [
    { kind: "box", at: [-4, -4, -3], size: [56, 42, 3], r: 3 },
    ...container(0, 0, 0, "c0", false),
    ...container(0, 18, 0, "c1", false),
    ...container(0, 9, 15, "c2", true),
  ],
  groups: { c0: { move: [14, 0, 0] }, c1: { move: [14, 0, 0] }, c2: { move: [0, 0, 12] } },
  mark: "c2",
};

export default figure;
