import type { Figure, Part } from "../types";

const ports = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => 7 + k * 7.5);
const plugged = [1, 2, 4, 6];

const figure: Figure = {
  slug: "network-switch",
  title: "Commutateur réseau",
  description: "Deux commutateurs empilés et leurs câbles : la prise sous le pointeur se débranche.",
  category: "donnees",
  tags: ["réseau", "switch", "commutateur", "ethernet", "câble", "lan", "infrastructure"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [26, 72, 9], r: 2 },
    ...ports.map((y): Part => ({ kind: "panel", face: "x", at: 26, rect: [y, 2, y + 5, 6.5], r: 0.8 })),
    { kind: "box", at: [0, 0, 11], size: [26, 72, 9], r: 2, tone: "accent" },
    { kind: "dots", points: ports.map((y) => [26, y + 2.5, 15.5] as [number, number, number]), level: "off", size: 1.2 },
    { kind: "dots", points: [[26, 7 + 2.5 * 3 + 2.5, 15.5]], level: "on", size: 1.2 },
    ...plugged.flatMap((k): Part[] => {
      const y = ports[k] + 2.5;
      const group = `p${k}`;
      return [
        { kind: "box", at: [26, y - 2, 2.5], size: [6, 4, 3.5], r: 0.8, group },
        { kind: "line", points: [[32, y, 4.2], [40, y, 3], [46, y + 2, 0.5], [58, y + 6, 0]], strong: true, group },
      ];
    }),
  ],
  groups: Object.fromEntries(plugged.map((k) => [`p${k}`, { move: [7, 0, 0] }])),
  mark: "p2",
};

export default figure;
