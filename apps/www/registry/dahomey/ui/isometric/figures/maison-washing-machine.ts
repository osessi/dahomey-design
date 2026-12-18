import type { Figure } from "../types";

const figure: Figure = {
  slug: "maison-washing-machine",
  title: "Lave-linge",
  description: "Un lave-linge à hublot et son panier de linge : le hublot s'ouvre, le bac à lessive glisse, le linge se soulève.",
  category: "maison",
  tags: ["lave-linge", "machine à laver", "lessive", "linge", "buanderie", "électroménager", "hublot"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [34, 36, 42], r: 2.5 },
    { kind: "panel", face: "x", at: 34, rect: [2, 33, 34, 40], r: 1 },
    { kind: "dots", points: [[34, 24, 36.5], [34, 28, 36.5]], level: "off", size: 1.2 },
    { kind: "box", at: [31, 3, 34], size: [4, 11, 4.5], r: 1, inset: 0.5, group: "tray" },
    { kind: "cyl", axis: "x", at: [34, 18, 17], radius: 12, h: 1.5, inset: 0.6 },
    { kind: "cyl", axis: "x", at: [34.5, 18, 17], radius: 11, h: 2.5, group: "door", tone: "accent" },
    { kind: "cyl", axis: "x", at: [36, 18, 17], radius: 8, h: 1.5, group: "door" },
    { kind: "cyl", at: [18, 56, 0], radius: 10, top: 12, h: 15, inset: 1 },
    { kind: "sphere", at: [16, 54, 17], radius: 6, group: "laundry" },
    { kind: "sphere", at: [21, 60, 16], radius: 5, group: "laundry" },
  ],
  groups: { door: { move: [7, 0, 0] }, tray: { move: [9, 0, 0] }, laundry: { move: [0, 0, 7] } },
  mark: "door",
};

export default figure;
