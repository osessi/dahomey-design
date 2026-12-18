import type { Figure } from "../types";

// A tripod turnstile beside its lane: a cabinet with a card reader, three arms, one across the lane.
const figure: Figure = {
  slug: "securite-turnstile",
  title: "Tourniquet d'accès",
  description: "Un tourniquet à trois bras et son lecteur : le bras qui barre le passage s'abaisse, le voyant du lecteur s'allume.",
  category: "securite",
  tags: ["tourniquet", "accès", "portique", "passage", "contrôle", "entrée"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -10, -2], size: [84, 70, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [60, 14, 34], r: 3 },
    { kind: "extrude", axis: "x", from: 6, to: 22, profile: [[2, 34], [12, 34], [12, 37], [2, 39]], r: 1 },
    { kind: "dots", points: [[18, 8, 38]], level: "on", size: 1.3, group: "led" },
    { kind: "panel", face: "z", at: 38.4, rect: [8, 4, 16, 10], r: 1, group: "led" },
    { kind: "cyl", axis: "y", at: [40, 14, 26], radius: 4, h: 3, inset: 0.8 },
    { kind: "line", points: [[40, 17, 26], [40, 22, 40]], strong: true },
    { kind: "line", points: [[40, 17, 26], [40, 22, 14]], strong: true },
    { kind: "cyl", axis: "y", at: [40, 17, 26], radius: 2, h: 32, group: "arm", tone: "accent" },
    { kind: "box", at: [0, 46, 0], size: [60, 4, 30], r: 2 },
  ],
  groups: { arm: { move: [0, 0, -14] }, led: { move: [0, 0, 3] } },
  mark: "arm",
};

export default figure;
