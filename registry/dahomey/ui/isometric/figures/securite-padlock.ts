import type { Figure } from "../types";

// A padlock facing +y, its shackle built from two legs, two rounded corners and a bar; the key lies beside it.
const figure: Figure = {
  slug: "securite-padlock",
  title: "Cadenas",
  description: "Un cadenas fermé et sa clé : l'anse se soulève pour ouvrir, la clé se lève vers la serrure.",
  category: "securite",
  tags: ["cadenas", "verrou", "clé", "protection", "fermeture", "accès"],
  pro: false,
  parts: [
    { kind: "box", at: [-14, -14, -3], size: [90, 50, 3], r: 4 },
    { kind: "cyl", at: [26, 8, 18], radius: 2.6, h: 26, group: "shackle" },
    { kind: "sphere", at: [26, 8, 44], radius: 2.6, group: "shackle" },
    { kind: "cyl", axis: "x", at: [8, 8, 44], radius: 2.6, h: 18, group: "shackle" },
    { kind: "sphere", at: [8, 8, 44], radius: 2.6, group: "shackle" },
    { kind: "cyl", at: [8, 8, 18], radius: 2.6, h: 26, group: "shackle" },
    { kind: "box", at: [0, 0, 0], size: [34, 16, 26], r: 4, tone: "accent" },
    { kind: "panel", face: "y", at: 16, rect: [3, 3, 31, 23], r: 3 },
    { kind: "cyl", axis: "y", at: [17, 16, 14], radius: 2.6, h: 0.4, inset: 0.4 },
    { kind: "box", at: [16.2, 16, 7], size: [1.6, 0.4, 6], r: 0.6, inset: 0.1 },
    { kind: "cyl", at: [52, 20, 0], radius: 6, h: 2, inset: 1.2, group: "key" },
    { kind: "cyl", at: [52, 20, 0], radius: 2.4, h: 2.1, inset: 0.4, group: "key" },
    { kind: "box", at: [44, 18.8, 0], size: [3, 2.4, 2], r: 0.6, inset: 0.2, group: "key" },
    { kind: "box", at: [28, 18.8, 0], size: [18, 2.4, 2], r: 0.8, inset: 0.3, group: "key" },
    { kind: "box", at: [30, 21.2, 0], size: [3, 2, 2], r: 0.4, inset: 0.2, group: "key" },
    { kind: "box", at: [36, 21.2, 0], size: [2, 3, 2], r: 0.4, inset: 0.2, group: "key" },
  ],
  groups: { shackle: { move: [0, 0, 10] }, key: { move: [-8, 0, 10] } },
  mark: "shackle",
};

export default figure;
