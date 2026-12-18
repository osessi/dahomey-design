import type { Figure, Part } from "../types";

// An invoice lying flat, its rows and total, and a rubber stamp waiting above the paid box.
const figure: Figure = {
  slug: "finance-invoice-stamp",
  title: "Facture et tampon",
  description: "Une facture posée à plat, ses lignes et son total, et un tampon encreur : le tampon descend sur la case réglée.",
  category: "finance",
  tags: ["facture", "tampon", "payée", "comptabilité", "devis", "règlement"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [74, 100, 1.4], r: 1.5, inset: 0.5 },
    { kind: "panel", face: "z", at: 1.4, rect: [8, 8, 30, 20], r: 1 },
    ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "line", points: [[8, 30 + k * 9, 1.5], [k % 2 ? 50 : 60, 30 + k * 9, 1.5]] })),
    ...[0, 1, 2, 3, 4].map((k): Part => ({ kind: "line", points: [[64, 30 + k * 9, 1.5], [68, 30 + k * 9, 1.5]] })),
    { kind: "line", points: [[40, 78, 1.5], [68, 78, 1.5]], strong: true },
    { kind: "panel", face: "z", at: 1.5, rect: [8, 80, 34, 94], r: 2, strong: true },
    { kind: "panel", face: "z", at: 1.6, rect: [11, 83, 31, 91], r: 1.2, group: "stamp" },
    { kind: "box", at: [8, 80, 16], size: [26, 14, 4], r: 1.5, group: "stamp", tone: "accent" },
    { kind: "box", at: [10, 82, 20], size: [22, 10, 3], r: 1.2, group: "stamp" },
    { kind: "cyl", at: [21, 87, 23], radius: 2.6, h: 12, group: "stamp" },
    { kind: "sphere", at: [21, 87, 39], radius: 6, group: "stamp" },
    { kind: "cyl", at: [96, 44, 0], radius: 12, h: 5, inset: 1.4, group: "pad" },
    { kind: "panel", face: "z", at: 5, rect: [88, 36, 104, 52], r: 8, plate: true, group: "pad" },
  ],
  groups: { stamp: { move: [0, 0, -14] }, pad: { move: [0, 0, 5] } },
  mark: "stamp",
};

export default figure;
