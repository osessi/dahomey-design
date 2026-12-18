import type { Figure, Part } from "../types";

// A rack of five test tubes; the one under the pointer is drawn out of it.
const tubes = [0, 1, 2, 3, 4];

const figure: Figure = {
  slug: "sante-test-tubes",
  title: "Tubes à essai",
  description: "Un portoir de tubes à essai et leurs échantillons : le tube sous le pointeur sort du portoir.",
  category: "sante",
  tags: ["tube à essai", "laboratoire", "analyse", "prélèvement", "échantillon", "santé", "biologie"],
  pro: false,
  parts: [
    { kind: "box", at: [-12, -40, -2], size: [26, 82, 2], r: 3 },
    { kind: "box", at: [-6, -36, 0], size: [14, 72, 14], r: 2 },
    ...[...tubes].reverse().flatMap((k): Part[] => {
      const y = 24 - k * 13;
      const g = `t${k}`;
      return [
        { kind: "cyl", at: [1, y, 13], radius: 3.4, h: 26, inset: 0.4, group: g },
        { kind: "cyl", at: [1, y, 13], radius: 3, h: 6 + ((k * 7) % 10), inset: 0.3, group: g, tone: k === 2 ? "accent" : "base" },
        { kind: "cyl", at: [1, y, 39], radius: 4, h: 3, inset: 0.4, group: g },
      ];
    }),
  ],
  groups: Object.fromEntries(tubes.map((k) => [`t${k}`, { move: [0, 0, 12] }])),
  mark: "t2",
};

export default figure;
