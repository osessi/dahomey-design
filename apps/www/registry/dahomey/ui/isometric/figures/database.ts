import type { Figure, Part } from "../types";

const layers: Part[] = [0, 1, 2].flatMap((i): Part[] => {
  const z = i * 20;
  const group = `l${i}`;
  const led = (deg: number): [number, number, number] => [26 * Math.cos((deg * Math.PI) / 180), 26 * Math.sin((deg * Math.PI) / 180), z + 7];
  return [
    { kind: "cyl", at: [0, 0, z], radius: 26, h: 13, inset: 1.6, group, tone: i === 2 ? "accent" : "base" },
    { kind: "dots", points: [led(28), led(36)], level: i === 1 ? "on" : "m", group },
    { kind: "line", points: [led(52), led(62)], group },
  ];
});

const figure: Figure = {
  slug: "database",
  title: "Base de données",
  description: "Trois disques empilés d'une base de données : celui sous le pointeur se soulève.",
  category: "donnees",
  tags: ["base de données", "sql", "stockage", "disque", "données", "serveur"],
  pro: false,
  parts: [{ kind: "cyl", at: [0, 0, -4], radius: 32, h: 3 }, ...layers],
  groups: { l0: { move: [0, 0, 5] }, l1: { move: [0, 0, 5] }, l2: { move: [0, 0, 9] } },
  mark: "l1",
};

export default figure;
