import type { Figure, Part } from "../types";

// Window rows on the two visible faces of the tower.
const windows: Part[] = [];
for (const z of [12, 21, 30, 39])
  for (const u of [-24, -15, -6, 3, 12]) {
    windows.push({ kind: "panel", face: "x", at: 14, rect: [u, z, u + 6, z + 5], r: 0.6 });
  }
for (const z of [12, 21, 30, 39]) for (const u of [-26, -17, -8, 1]) windows.push({ kind: "panel", face: "y", at: 22, rect: [u, z, u + 6, z + 5], r: 0.6 });

const figure: Figure = {
  slug: "sante-hospital",
  title: "Hôpital",
  description: "Un hôpital, sa tour de chambres et son entrée des urgences : la croix du toit se lève, la porte coulisse.",
  category: "sante",
  tags: ["hôpital", "santé", "clinique", "urgences", "soins", "bâtiment", "médecine"],
  pro: false,
  parts: [
    { kind: "box", at: [-40, -36, -2], size: [96, 84, 2], r: 3 },
    { kind: "box", at: [-34, -30, 0], size: [48, 52, 48], r: 1 },
    ...windows,
    { kind: "box", at: [-30, -26, 48], size: [40, 44, 2], r: 1 },
    { kind: "box", at: [-12, -3, 50], size: [4, 6, 18], r: 0.8, group: "cross", tone: "accent" },
    { kind: "box", at: [-12, -9, 56], size: [4, 18, 6], r: 0.8, group: "cross", tone: "accent" },
    { kind: "box", at: [14, -22, 0], size: [28, 40, 16], r: 1 },
    { kind: "box", at: [42, -10, 13], size: [10, 18, 1.6], r: 0.6, inset: 0.3 },
    ...[-9, 7].map((y): Part => ({ kind: "cyl", at: [50, y, 0], radius: 0.8, h: 13, inset: 0.2 })),
    { kind: "panel", face: "x", at: 42, rect: [-7, 0, 5, 11], r: 0.6, plate: true },
    { kind: "panel", face: "x", at: 42.2, rect: [-7, 0, -1, 11], r: 0.4, plate: true, strong: true, group: "door" },
    { kind: "panel", face: "x", at: 42.2, rect: [-1, 0, 5, 11], r: 0.4, plate: true, strong: true, group: "door2" },
    { kind: "dots", points: [[42, 12, 16.5], [42, -16, 16.5]], level: "on", size: 1.2 },
  ],
  groups: { cross: { move: [0, 0, 8] }, door: { move: [0, -5, 0] }, door2: { move: [0, 5, 0] } },
  mark: "cross",
};

export default figure;
