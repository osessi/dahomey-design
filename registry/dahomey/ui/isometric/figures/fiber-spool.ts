import type { Figure } from "../types";

// A spool of optical fibre on its axis (y), the free end running to a connector on the ground.
const figure: Figure = {
  slug: "fiber-spool",
  title: "Bobine de fibre optique",
  description: "Une bobine de fibre optique dont le brin libre court jusqu'à un connecteur : la bobine roule, le connecteur se soulève.",
  category: "donnees",
  tags: ["fibre optique", "bobine", "câble", "réseau", "déploiement", "télécom"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -6, -3], size: [90, 42, 3], r: 3 },
    { kind: "cyl", axis: "y", at: [0, 0, 24], radius: 24, h: 3, inset: 1, group: "spool" },
    { kind: "cyl", axis: "y", at: [0, 3, 24], radius: 18, h: 22, inset: 0.8, group: "spool", tone: "accent" },
    { kind: "cyl", axis: "y", at: [0, 25, 24], radius: 24, h: 3, inset: 1, group: "spool" },
    { kind: "cyl", axis: "y", at: [0, 28, 24], radius: 4, h: 2, inset: 0.6, group: "spool" },
    { kind: "line", points: [[16, 14, 15], [44, 14, 2]], ends: ["spool", "plug"], strong: true },
    { kind: "box", at: [44, 11, 0], size: [10, 6, 5], r: 1.2, group: "plug" },
    { kind: "box", at: [54, 12.5, 1.5], size: [4, 3, 2], r: 0.6, inset: 0.3, group: "plug" },
  ],
  groups: { spool: { move: [8, 0, 0] }, plug: { move: [0, 0, 8] } },
  mark: "plug",
  spread: 0.3,
};

export default figure;
