import type { Figure, Part } from "../types";

const flange = (x: number): Part => ({ kind: "cyl", axis: "x", at: [x, 0, 12], radius: 6.5, h: 2.5, inset: 0.6 });
const support = (x: number): Part => ({ kind: "box", at: [x - 3, -3, 0], size: [6, 6, 6], r: 1 });

const figure: Figure = {
  slug: "industrie-valve",
  title: "Vanne et tuyauterie",
  description: "Une vanne sur une conduite et son manomètre : le volant monte en s'ouvrant, le cadran se tourne vers vous.",
  category: "industrie",
  tags: ["vanne", "tuyauterie", "conduite", "manomètre", "pression", "fluide", "maintenance"],
  pro: false,
  parts: [
    support(-24),
    support(40),
    { kind: "cyl", axis: "x", at: [-36, 0, 12], radius: 4.5, h: 30, inset: 0.8 },
    flange(-8),
    { kind: "cyl", at: [0, 0, 4], radius: 8, h: 16, rings: [[8, 9.5]], inset: 1 },
    { kind: "cyl", axis: "x", at: [8, 0, 12], radius: 4.5, h: 44, inset: 0.8 },
    flange(6),
    { kind: "cyl", at: [0, 0, 20], radius: 2.2, h: 8, inset: 0.4 },
    { kind: "cyl", at: [0, 0, 28], radius: 1.2, h: 6, inset: 0.3, group: "wheel" },
    { kind: "cyl", at: [0, 0, 33], radius: 11, h: 1.8, inset: 0.6, group: "wheel", tone: "accent" },
    { kind: "panel", face: "z", at: 34.8, rect: [-8, -8, 8, 8], r: 8, plate: true, group: "wheel" },
    ...[0, 1, 2].map((k): Part => {
      const a = (k * Math.PI) / 3;
      return { kind: "line", points: [[-8 * Math.cos(a), -8 * Math.sin(a), 34.8], [8 * Math.cos(a), 8 * Math.sin(a), 34.8]], group: "wheel" };
    }),
    { kind: "cyl", at: [32, 0, 16], radius: 1.2, h: 10, inset: 0.3 },
    { kind: "cyl", axis: "y", at: [32, -2, 31], radius: 6, h: 2.5, inset: 0.8, group: "gauge" },
    { kind: "line", points: [[32, 0.6, 31], [35, 0.6, 34]], strong: true, group: "gauge" },
    { kind: "dots", points: [[32, 0.6, 31]], size: 1, group: "gauge" },
    flange(50),
  ],
  groups: { wheel: { move: [0, 0, 6] }, gauge: { move: [0, 3, 3] } },
  mark: "wheel",
};

export default figure;
