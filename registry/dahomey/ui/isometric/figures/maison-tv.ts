import type { Figure } from "../types";

const figure: Figure = {
  slug: "maison-tv",
  title: "Télévision",
  description: "Un téléviseur sur son meuble bas : l'image sort de l'écran, la télécommande et l'enceinte se soulèvent.",
  category: "maison",
  tags: ["télévision", "téléviseur", "écran", "salon", "film", "meuble tv", "multimédia"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [22, 92, 14], r: 1.5 },
    { kind: "panel", face: "x", at: 22, rect: [3, 3, 30, 11], r: 1 },
    { kind: "panel", face: "x", at: 22, rect: [32, 3, 60, 11], r: 1 },
    { kind: "panel", face: "x", at: 22, rect: [62, 3, 89, 11], r: 1 },
    { kind: "box", at: [6, 38, 14], size: [10, 16, 1.5], r: 1 },
    { kind: "box", at: [9, 44, 15.5], size: [3, 4, 5], r: 0.8, inset: 0.3 },
    { kind: "box", at: [8, 6, 19], size: [3, 80, 46], r: 1.5 },
    { kind: "panel", face: "x", at: 11, rect: [8.5, 21.5, 83.5, 62.5], r: 1, plate: true },
    { kind: "box", at: [11, 30, 30], size: [1.5, 36, 24], r: 1, inset: 0.4, group: "picture", tone: "accent" },
    { kind: "line", points: [[12.5, 64, 32], [12.5, 54, 44], [12.5, 47, 37], [12.5, 38, 48], [12.5, 32, 32]], strong: true, group: "picture" },
    { kind: "cyl", at: [12, 0, 14], radius: 3.5, h: 16, inset: 0.5, group: "speaker" },
    { kind: "box", at: [14, 72, 14], size: [5, 12, 1.6], r: 1, inset: 0.3, group: "remote" },
  ],
  groups: { picture: { move: [12, 0, 0] }, speaker: { move: [0, 0, 6] }, remote: { move: [0, 0, 5] } },
  mark: "picture",
};

export default figure;
