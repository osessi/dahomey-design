import type { Figure, Part } from "../types";

// A counting frame: rods along y between two uprights, beads pushed to either side.
const rows = [0, 1, 2, 3, 4];
const counts = [3, 5, 2, 4, 1];

const figure: Figure = {
  slug: "education-abacus",
  title: "Boulier",
  description: "Un boulier de classe, ses tringles et ses perles : la rangée sous le pointeur fait glisser ses perles.",
  category: "education",
  tags: ["boulier", "calcul", "mathématiques", "compter", "école", "éducation", "primaire"],
  pro: false,
  parts: [
    { kind: "box", at: [-12, -40, -2], size: [24, 80, 2], r: 3 },
    { kind: "box", at: [-6, -36, 0], size: [12, 4, 4], r: 1 },
    { kind: "box", at: [-2, -36, 0], size: [4, 4, 54], r: 1 },
    ...rows.flatMap((r): Part[] => {
      const z = 12 + r * 9;
      const g = `r${r}`;
      const beads: Part[] = Array.from({ length: counts[r] }, (_, i): Part => ({
        kind: "cyl",
        axis: "y",
        at: [0, -31 + i * 5.2, z],
        radius: 3.4,
        h: 4.6,
        inset: 0.5,
        group: g,
        tone: r === 2 ? "accent" : "base",
      }));
      return [{ kind: "line", points: [[0, -32, z], [0, 32, z]] }, ...beads];
    }),
    { kind: "box", at: [-2, 32, 0], size: [4, 4, 54], r: 1 },
    { kind: "box", at: [-6, 32, 0], size: [12, 4, 4], r: 1 },
    { kind: "box", at: [-2, -36, 54], size: [4, 72, 4], r: 1 },
  ],
  groups: Object.fromEntries(rows.map((r) => [`r${r}`, { move: [0, 18, 0] }])),
  mark: "r2",
};

export default figure;
