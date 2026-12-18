import type { Figure, Part } from "../types";

// An open blade chassis: six blades slotted in from the top, side by side along y.
const blades = [0, 1, 2, 3, 4, 5].map((i) => ({ id: `b${i}`, y: 3 + i * 7.5 }));

const figure: Figure = {
  slug: "blade-chassis",
  title: "Châssis de serveurs lames",
  description: "Un châssis ouvert garni de six serveurs lames : la lame sous le pointeur sort par le haut.",
  category: "donnees",
  tags: ["lame", "blade", "serveur", "châssis", "datacenter", "calcul"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [30, 51, 22], r: 2.5 },
    { kind: "panel", face: "z", at: 22, rect: [2, 2, 28, 49], r: 1.5, plate: true },
    ...blades.flatMap((b, i): Part[] => [
      { kind: "box", at: [3, b.y, 8], size: [24, 5.5, 18], r: 1, inset: 0.5, group: b.id, tone: i === 3 ? "accent" : "base" },
      { kind: "panel", face: "x", at: 27, rect: [b.y + 1.2, 20, b.y + 4.3, 24], r: 0.6, group: b.id },
      { kind: "dots", points: [[27, b.y + 2.75, 18]], level: i === 3 ? "on" : "m", size: 0.8, group: b.id },
    ]),
    { kind: "panel", face: "x", at: 30, rect: [4, 4, 47, 9], r: 1.5 },
  ],
  groups: Object.fromEntries(blades.map((b) => [b.id, { move: [0, 0, 14] }])),
  mark: "b3",
  spread: 0.1,
};

export default figure;
