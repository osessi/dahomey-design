import type { Figure, Part } from "../types";

// A pond: the water, lily pads with one flower, reeds on the bank, a frog on a pad.
const pad = (x: number, y: number, r: number, g?: string): Part => ({ kind: "cyl", at: [x, y, 1], radius: r, h: 0.8, inset: 0.6, group: g });

const figure: Figure = {
  slug: "nature-pond",
  title: "Mare aux nénuphars",
  description: "Une mare, ses nénuphars, ses roseaux et une grenouille : la grenouille saute, la fleur de lotus s'ouvre.",
  category: "nature",
  tags: ["mare", "étang", "nénuphar", "grenouille", "roseau", "nature", "eau"],
  pro: false,
  parts: [
    { kind: "slab", points: [[-36, -10], [-20, -32], [14, -36], [38, -16], [36, 18], [12, 34], [-24, 28]], z: -2, h: 2, r: 8 },
    { kind: "slab", points: [[-28, -8], [-16, -26], [12, -28], [30, -14], [28, 14], [8, 26], [-20, 22]], z: 0, h: 0.6, r: 6 },
    ...[[-26, -18], [-23, -22], [-20, -25], [-16, -27], [-12, -29]].flatMap(([x, y], i): Part[] => [
      { kind: "line", points: [[x, y, 0], [x - 1, y - 1, 20 + (i % 3) * 5]], strong: true, group: "reeds" },
      { kind: "cyl", at: [x - 1, y - 1, 13 + (i % 3) * 5], radius: 1.2, h: 5, inset: 0.2, group: "reeds" },
    ]),
    pad(-8, -10, 6),
    pad(10, -8, 5),
    { kind: "cyl", at: [10, -8, 1.8], radius: 3, top: 1, h: 4, rings: [[2, 3.6]], inset: 0.3, group: "lotus", tone: "accent" },
    pad(-4, 12, 7),
    { kind: "cyl", at: [-4, 12, 1.8], radius: 4.6, top: 3, h: 4.5, rings: [[2, 4.6]], inset: 0.4, group: "frog" },
    { kind: "sphere", at: [-1, 11, 6.8], radius: 1.8, group: "frog" },
    { kind: "sphere", at: [-3, 15, 6.8], radius: 1.8, group: "frog" },
    pad(16, 12, 4.4),
  ],
  groups: { frog: { move: [6, 0, 8] }, lotus: { move: [0, 0, 3] }, reeds: { move: [0, -2, 2] } },
  mark: "frog",
};

export default figure;
