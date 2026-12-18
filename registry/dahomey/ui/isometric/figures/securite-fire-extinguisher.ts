import type { Figure } from "../types";

// A fire extinguisher on its wall bracket: cylinder, valve head, lever, safety pin and hose.
const figure: Figure = {
  slug: "securite-fire-extinguisher",
  title: "Extincteur",
  description: "Un extincteur sur son support mural : la goupille se retire, la poignée se lève, prête à servir.",
  category: "securite",
  tags: ["extincteur", "incendie", "secours", "prévention", "évacuation", "pompier"],
  pro: false,
  parts: [
    { kind: "box", at: [-18, -6, -2], size: [56, 44, 2], r: 3 },
    { kind: "box", at: [-14, -6, 0], size: [44, 4, 80], r: 1.5 },
    { kind: "box", at: [-6, -2, 34], size: [24, 6, 4], r: 1.2 },
    { kind: "cyl", at: [6, 12, 0], radius: 11, h: 52, rings: [[48, 10], [54, 6]], top: 4, inset: 1.2, tone: "accent" },
    { kind: "panel", face: "y", at: 23, rect: [0, 20, 12, 34], r: 1.5 },
    { kind: "cyl", at: [6, 12, 56], radius: 4, h: 6 },
    { kind: "box", at: [0, 9, 62], size: [16, 6, 5], r: 1.5 },
    { kind: "line", points: [[14, 12, 64], [22, 18, 46], [20, 24, 20], [16, 24, 8]], strong: true },
    { kind: "cyl", at: [16, 24, 3], radius: 2, top: 1.2, h: 6 },
    { kind: "box", at: [-4, 9, 67], size: [20, 6, 2.4], r: 1, group: "lever" },
    { kind: "cyl", axis: "y", at: [8, 15, 64], radius: 1.8, h: 2, inset: 0.4, group: "pin" },
    { kind: "line", closed: true, points: Array.from({ length: 16 }, (_, k): [number, number, number] => [8 + 3.2 * Math.cos((k / 16) * Math.PI * 2), 18, 64 + 3.2 * Math.sin((k / 16) * Math.PI * 2)]), strong: true, group: "pin" },
  ],
  groups: { pin: { move: [0, 10, 0] }, lever: { move: [0, 0, 5] } },
  mark: "pin",
};

export default figure;
