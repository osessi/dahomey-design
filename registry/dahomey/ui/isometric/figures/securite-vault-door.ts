import type { Figure, Part } from "../types";

// A bank vault: a round door set in a thick wall facing +y, its locking bolts and a spoked wheel.
const figure: Figure = {
  slug: "securite-vault-door",
  title: "Porte de chambre forte",
  description: "La porte ronde d'une chambre forte : la porte se décolle du mur, son volant à rayons s'avance.",
  category: "securite",
  tags: ["chambre forte", "coffre", "banque", "porte blindée", "verrou", "sécurité"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -6, -3], size: [100, 40, 3], r: 4 },
    { kind: "box", at: [0, 0, 0], size: [80, 10, 80], r: 2 },
    { kind: "cyl", axis: "y", at: [40, 10, 40], radius: 32, h: 1, inset: 1 },
    { kind: "cyl", axis: "y", at: [40, 10, 40], radius: 28, h: 6, inset: 1.6, group: "door" },
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((k): Part => ({ kind: "dots", points: [[40 + 23 * Math.cos((k * Math.PI) / 4), 16, 40 + 23 * Math.sin((k * Math.PI) / 4)]], size: 1.4, group: "door" })),
    { kind: "cyl", axis: "y", at: [40, 16, 40], radius: 5, h: 4, inset: 0.8, group: "wheel", tone: "accent" },
    ...[0, 1, 2].map((k): Part => {
      const a = (k * Math.PI) / 3 + Math.PI / 6;
      return { kind: "line", points: [[40 - 16 * Math.cos(a), 20, 40 - 16 * Math.sin(a)], [40 + 16 * Math.cos(a), 20, 40 + 16 * Math.sin(a)]], strong: true, group: "wheel" };
    }),
    ...[0, 1, 2, 3, 4, 5].map((k): Part => {
      const a = (k * Math.PI) / 3 + Math.PI / 6;
      return { kind: "sphere", at: [40 + 16 * Math.cos(a), 20, 40 + 16 * Math.sin(a)], radius: 1.8, group: "wheel" };
    }),
  ],
  groups: { door: { move: [0, 8, 0] }, wheel: { move: [0, 14, 0] } },
  mark: "wheel",
  spread: 0.55,
};

export default figure;
