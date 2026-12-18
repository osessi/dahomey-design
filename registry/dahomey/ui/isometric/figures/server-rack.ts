import type { Figure, Part } from "../types";

const units: Part[] = [0, 1, 2, 3, 4].flatMap((i): Part[] => {
  const z = 8 + i * 13;
  const group = `u${i}`;
  return [
    { kind: "box", at: [30, 4, z], size: [8, 32, 10], r: 1.5, group },
    { kind: "panel", face: "x", at: 38, rect: [17, z + 3, 33, z + 7], r: 1, group },
    { kind: "dots", points: [[38, 8, z + 5], [38, 12, z + 5]], level: i === 2 ? "on" : "m", group },
  ];
});

const figure: Figure = {
  slug: "server-rack",
  title: "Baie de serveurs",
  description: "Une baie de cinq serveurs : celui sous le pointeur sort de son logement.",
  category: "donnees",
  tags: ["serveur", "baie", "rack", "datacenter", "hébergement", "infrastructure"],
  pro: false,
  parts: [
    { kind: "box", at: [-3, -3, -4], size: [40, 46, 4], r: 2 },
    { kind: "box", at: [0, 0, 0], size: [34, 40, 76], r: 3 },
    ...units,
  ],
  groups: Object.fromEntries([0, 1, 2, 3, 4].map((i) => [`u${i}`, { move: [16, 0, 0] }])),
  mark: "u2",
  spread: 0.15,
};

export default figure;
