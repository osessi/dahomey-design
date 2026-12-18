import type { Figure, Part } from "../types";

/** A yam tuber lying along y: thick in the middle, tapering to both ends. */
function yam(x: number, y: number, z: number, L: number, g: string, accent = false): Part[] {
  const tone = accent ? "accent" : "base";
  return [
    { kind: "cyl", axis: "y", at: [x, y, z], radius: 2, top: 4.6, h: L * 0.45, inset: 0.4, group: g, tone },
    { kind: "cyl", axis: "y", at: [x, y + L * 0.45, z], radius: 4.6, top: 2.6, h: L * 0.55, inset: 0.4, group: g, tone },
  ];
}

const figure: Figure = {
  slug: "afrique-yam-pile",
  title: "Tas d'ignames",
  description: "Un tas d'ignames au marché, rangées en pyramide, et la balance du vendeur : l'igname sous le pointeur se soulève.",
  category: "afrique",
  tags: ["igname", "marché", "tubercule", "récolte", "agriculture", "bénin", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -30, -2], size: [64, 64, 2], r: 4 },
    { kind: "box", at: [-24, -24, 0], size: [40, 40, 2], r: 1 },
    ...yam(-16, -18, 6.6, 34, "y0"),
    ...yam(-6, -20, 6.6, 36, "y1"),
    ...yam(4, -17, 6.6, 32, "y2"),
    ...yam(-11, -16, 14.6, 32, "y3"),
    ...yam(-1, -19, 14.6, 34, "y4", true),
    ...yam(-6, -17, 22.6, 30, "y5"),
    { kind: "box", at: [22, 14, 0], size: [8, 12, 6], r: 1.5 },
    { kind: "cyl", at: [26, 20, 6], radius: 5, top: 6, h: 2, inset: 0.4, group: "scale" },
  ],
  groups: { y0: { move: [-4, 0, 1] }, y1: { move: [-4, 0, 1] }, y4: { move: [0, 0, 6] }, y5: { move: [0, 0, 6] }, y3: { move: [0, 0, 6] }, y2: { move: [4, 0, 2] }, scale: { move: [0, 0, 3] } },
  mark: "y4",
};

export default figure;
