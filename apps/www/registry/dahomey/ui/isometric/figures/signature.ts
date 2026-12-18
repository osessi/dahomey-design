import type { Figure, Part, Vec3 } from "../types";

const SCRIBBLE = [0.2, 0.95, 0.5, -0.5, -0.1, 0.2, 0.7, -0.3, 0.5, -0.4, 0.3];

const figure: Figure = {
  slug: "signature",
  title: "Document à signer",
  description: "Un document posé à plat, coin corné, et un stylo couché : le stylo se relève et vient se poser sur le cadre de signature.",
  category: "bureau",
  tags: ["signature", "contrat", "document", "stylo", "accord", "signer"],
  pro: false,
  parts: [
    { kind: "slab", points: [[0, 0], [86, 0], [86, 104], [74, 116], [0, 116]], z: 0, h: 1.6, r: 1.5 },
    { kind: "slab", points: [[86, 104], [74, 116], [74, 104]], z: 1.6, h: 0.6, r: 0.6 },
    ...[0, 1, 2, 3, 4, 5].map((k): Part => ({ kind: "line", points: [[12 + k * 9, 14, 1.7], [12 + k * 9, k % 3 === 2 ? 60 : 96, 1.7]] })),
    { kind: "panel", face: "z", at: 1.7, rect: [66, 46, 80, 96], r: 1.5 },
    { kind: "line", points: SCRIBBLE.map((v, k): Vec3 => [73 + v * 4.5, 52 + k * 3.8, 1.8]), strong: true, group: "sign" },
    { kind: "cyl", axis: "y", at: [104, 30, 2.8], radius: 2.8, h: 60, group: "pen", tone: "accent" },
    { kind: "cyl", axis: "y", at: [104, 90, 2.8], radius: 2.8, top: 0.6, h: 10, group: "pen" },
    { kind: "box", at: [104.5, 34, 5], size: [1.4, 18, 1.4], r: 0.6, inset: 0.3, group: "pen" },
  ],
  groups: { pen: { move: [-26, -6, 10] }, sign: { move: [0, 0, 2] } },
  mark: "sign",
};

export default figure;
