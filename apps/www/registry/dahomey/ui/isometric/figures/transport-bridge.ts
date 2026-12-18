import type { Figure, Part } from "../types";

// A cable-stayed bridge along x over a river: two pylons, fans of stays, a car and a boat.
const stays = (px: number): Part[] => [-26, -16, -6, 6, 16, 26].map((d): Part => ({ kind: "line", points: [[px, 10, 62 - Math.abs(d) * 0.2], [px + d * 1.3, 10, 22]] }));

const figure: Figure = {
  slug: "transport-bridge",
  title: "Pont à haubans",
  description: "Un pont à haubans au-dessus du fleuve : la voiture traverse le tablier, la pirogue passe sous le pont.",
  category: "transport",
  tags: ["pont", "haubans", "fleuve", "route", "ouvrage", "traversée"],
  pro: false,
  parts: [
    { kind: "box", at: [-20, -30, -4], size: [180, 80, 4], r: 4 },
    { kind: "panel", face: "z", at: 0, rect: [-20, -30, 160, 50], r: 4 },
    { kind: "box", at: [-20, -30, 0], size: [24, 80, 14], r: 2 },
    ...[[30, 40], [100, -20], [70, 34]].map(([x, y]): Part => ({ kind: "line", points: [[x, y, 0.1], [x + 14, y, 0.1]] })),
    { kind: "box", at: [60, -6, 1], size: [26, 8, 3], r: 2, group: "boat" },
    { kind: "box", at: [68, -5, 4], size: [8, 6, 3], r: 1, group: "boat" },
    ...stays(40),
    ...stays(104),
    { kind: "box", at: [36, 4, 0], size: [8, 12, 64], r: 1.5 },
    { kind: "box", at: [100, 4, 0], size: [8, 12, 64], r: 1.5, tone: "accent" },
    { kind: "box", at: [-20, 2, 18], size: [180, 16, 4], r: 1 },
    { kind: "line", points: [[-20, 10, 22.1], [160, 10, 22.1]] },
    { kind: "box", at: [8, 4, 22], size: [14, 5, 5], r: 2, group: "car" },
    { kind: "box", at: [11, 5, 27], size: [7, 3.4, 3], r: 1.2, group: "car" },
    { kind: "box", at: [136, -30, 0], size: [24, 80, 14], r: 2 },
  ],
  groups: { car: { move: [40, 0, 0] }, boat: { move: [0, 24, 0] } },
  mark: "car",
};

export default figure;
