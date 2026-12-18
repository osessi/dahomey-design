import type { Figure, Part } from "../types";

// A tensiometer: the case with its dial, the cuff rolled beside it and the bulb on its tube.
const figure: Figure = {
  slug: "sante-blood-pressure",
  title: "Tensiomètre",
  description: "Un tensiomètre manuel, son cadran, son brassard et sa poire : la poire se presse, l'aiguille du cadran monte.",
  category: "sante",
  tags: ["tensiomètre", "tension", "hypertension", "brassard", "consultation", "santé", "cardiologie"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -30, -2], size: [70, 64, 2], r: 4 },
    { kind: "box", at: [-24, -24, 0], size: [26, 32, 8], r: 3 },
    { kind: "cyl", at: [-11, -8, 8], radius: 11, h: 3, inset: 0.6 },
    { kind: "panel", face: "z", at: 11.1, rect: [-20, -17, -2, 1], r: 9, plate: true },
    ...Array.from({ length: 9 }, (_, k): Part => {
      const a = Math.PI * (0.8 + (k / 8) * 1.4);
      return { kind: "line", points: [[-11 + 7 * Math.cos(a), -8 + 7 * Math.sin(a), 11.2], [-11 + 8.5 * Math.cos(a), -8 + 8.5 * Math.sin(a), 11.2]] };
    }),
    { kind: "line", points: [[-11, -8, 11.4], [-16, -12, 11.4]], strong: true, group: "needle", tone: "accent" },
    { kind: "dots", points: [[-11, -8, 11.5]], size: 1.4 },
    { kind: "cyl", axis: "y", at: [12, -22, 7], radius: 7, h: 30, inset: 1, tone: "accent" },
    { kind: "line", points: [[2, -4, 6], [8, 8, 4], [12, 14, 6]] },
    { kind: "line", points: [[12, 14, 6], [18, 20, 5]], ends: [null, "bulb"] },
    { kind: "cyl", at: [22, 24, 0], radius: 4.6, top: 3.4, h: 10, rings: [[4, 5.2]], inset: 0.5, group: "bulb" },
  ],
  groups: { needle: { move: [0, -5, 0] }, bulb: { move: [3, 3, 2] } },
  mark: "needle",
};

export default figure;
