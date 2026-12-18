import type { Figure, Part, Vec3 } from "../types";

const pin = (x: number, y: number, group: string, accent = false): Part[] => [
  { kind: "panel", face: "z", at: 2, rect: [x - 2.5, y - 2.5, x + 2.5, y + 2.5], r: 2.5 },
  { kind: "cyl", at: [x, y, 2], radius: 0.3, top: 3.4, h: 10, inset: 0.3, group },
  { kind: "sphere", at: [x, y, 14], radius: 4.4, group, ...(accent ? { tone: "accent" as const } : {}) },
  { kind: "dots", points: [[x, y, 15]], size: 1.2, level: accent ? "m" : "off", group },
];

const route: Vec3[] = [[10, 50, 2], [10, 34, 2], [34, 34, 2], [34, 16, 2], [62, 16, 2], [62, 8, 2]];

const figure: Figure = {
  slug: "logistique-tracking-map",
  title: "Suivi de livraison",
  description: "Un plan de ville avec l'itinéraire d'un colis : les repères se lèvent, la camionnette avance sur sa route.",
  category: "logistique",
  tags: ["suivi", "livraison", "itinéraire", "carte", "géolocalisation", "tracking", "gps"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [74, 60, 2], r: 3 },
    ...[[4, 4, 28, 12], [40, 22, 70, 30], [4, 40, 28, 56], [42, 38, 70, 56], [16, 18, 28, 28]].map(([a, b, c, d]): Part => ({ kind: "panel", face: "z", at: 2, rect: [a, b, c, d], r: 1 })),
    { kind: "line", points: [[0, 34, 2], [74, 34, 2]] },
    { kind: "line", points: [[34, 0, 2], [34, 60, 2]] },
    { kind: "line", points: route, strong: true },
    ...pin(62, 8, "end", true),
    { kind: "box", at: [36, 13, 2], size: [10, 6, 5], r: 1.2, group: "van" },
    { kind: "box", at: [46, 14, 2], size: [3, 4, 3.5], r: 1, group: "van" },
    ...pin(10, 50, "start"),
  ],
  groups: { end: { move: [0, 0, 6] }, van: { move: [10, 0, 0] }, start: { move: [0, 0, 5] } },
  mark: "end",
};

export default figure;
