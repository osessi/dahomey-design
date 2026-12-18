import type { Figure, Vec3 } from "../types";

// A call-centre headset on its stand: headband, two ear cups along y and a boom microphone.
const band = (): Vec3[] => Array.from({ length: 15 }, (_, k): Vec3 => {
  const a = Math.PI * (k / 14);
  return [0, -16 * Math.cos(a), 44 + 20 * Math.sin(a)];
});

const figure: Figure = {
  slug: "communication-headset",
  title: "Casque micro",
  description: "Un casque avec micro posé sur son support : le casque se soulève, la perche du micro se rapproche.",
  category: "communication",
  tags: ["casque", "micro", "support client", "appel", "centre d'appels", "visio"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 16, h: 3, inset: 1 },
    { kind: "cyl", at: [0, 0, 3], radius: 2, h: 58 },
    { kind: "box", at: [-4, -6, 58], size: [8, 12, 4], r: 2 },
    { kind: "cyl", axis: "y", at: [0, -22, 40], radius: 9, h: 6, inset: 1.2, group: "set" },
    { kind: "line", points: band(), strong: true, group: "set" },
    { kind: "line", points: band().map(([x, y, z]): Vec3 => [x - 3, y, z]), group: "set" },
    { kind: "cyl", axis: "y", at: [0, 16, 40], radius: 9, h: 6, inset: 1.2, group: "set", tone: "accent" },
    { kind: "line", points: [[3, 21, 38], [22, 26, 40]], strong: true, group: "boom" },
    { kind: "sphere", at: [23.5, 26.5, 40], radius: 3.4, group: "boom" },
  ],
  groups: { set: { move: [0, 0, 8] }, boom: { move: [-6, 0, 6] } },
  mark: "set",
};

export default figure;
