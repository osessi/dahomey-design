import type { Figure, Part } from "../types";

const rows = [12, 26, 40, 54];
const at = [16, 34, 24, 40];
const goes = [14, -12, 12, -14];

const figure: Figure = {
  slug: "sliders",
  title: "Curseurs de réglage",
  description: "Une table de réglage à quatre curseurs : le curseur sous le pointeur glisse le long de sa piste.",
  category: "interface",
  tags: ["curseur", "slider", "réglage", "volume", "mixage", "filtre", "interface"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [62, 66, 5], r: 4 },
    ...rows.flatMap((y, i): Part[] => [
      { kind: "panel", face: "z", at: 5, rect: [8, y - 1.2, 54, y + 1.2], r: 1.2, strong: true },
      { kind: "box", at: [at[i] - 3, y - 4.5, 5], size: [6, 9, 5], r: 1.5, inset: 0.8, group: `s${i}`, tone: i === 1 ? "accent" : "base" },
    ]),
  ],
  groups: Object.fromEntries(rows.map((_, i) => [`s${i}`, { move: [goes[i], 0, 0] }])),
  mark: "s1",
};

export default figure;
