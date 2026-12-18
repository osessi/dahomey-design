import type { Figure } from "../types";

// The board's outline, rounded at the back and pointed at the front.
const board: [number, number][] = [
  [0, 0],
  [62, 0],
  [72, 3],
  [78, 8],
  [72, 13],
  [62, 16],
  [0, 16],
];

const figure: Figure = {
  slug: "maison-ironing-board",
  title: "Table et fer à repasser",
  description: "Une table à repasser, son fer et une pile de linge : le fer glisse, la pile se soulève.",
  category: "maison",
  tags: ["repassage", "fer à repasser", "linge", "vêtements", "ménage", "table à repasser", "maison"],
  pro: false,
  parts: [
    { kind: "line", points: [[10, 2, 0], [52, 2, 30]], strong: true },
    { kind: "line", points: [[52, 2, 0], [10, 2, 30]], strong: true },
    { kind: "line", points: [[10, 14, 0], [52, 14, 30]], strong: true },
    { kind: "line", points: [[52, 14, 0], [10, 14, 30]], strong: true },
    { kind: "slab", points: board, z: 30, h: 2.5, r: 3 },
    { kind: "box", at: [4, 2, 32.5], size: [16, 12, 3], r: 1.5, group: "linen" },
    { kind: "box", at: [5, 2.5, 35.5], size: [14, 11, 3], r: 1.5, group: "linen" },
    { kind: "slab", points: [[42, 3], [54, 3], [60, 8], [54, 13], [42, 13]], z: 32.5, h: 3, r: 1.5, group: "iron", tone: "accent" },
    { kind: "line", points: [[44, 8, 35.5], [46, 8, 40], [53, 8, 40], [55, 8, 35.5]], strong: true, group: "iron" },
  ],
  groups: { iron: { move: [-12, 0, 2] }, linen: { move: [0, 0, 6] } },
  mark: "iron",
};

export default figure;
