import type { Figure } from "../types";

// A wheelchair seen from its left side: big wheels with push rims, seat, back, footrest and casters.
const figure: Figure = {
  slug: "sante-wheelchair",
  title: "Fauteuil roulant",
  description: "Un fauteuil roulant, ses grandes roues et ses roulettes : le coussin se soulève, le dossier s'incline, le repose-pieds remonte.",
  category: "sante",
  tags: ["fauteuil roulant", "mobilité", "handicap", "accessibilité", "santé", "patient", "inclusion"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -20, -2], size: [76, 48, 2], r: 4 },
    { kind: "cyl", axis: "y", at: [4, -14, 14], radius: 14, h: 2, inset: 1.6 },
    { kind: "cyl", axis: "x", at: [-3, -14, 32], radius: 1, h: 7, inset: 0.2, group: "back" },
    { kind: "box", at: [-2, -12, 18], size: [3, 24, 22], r: 1, group: "back" },
    { kind: "box", at: [0, -12, 16], size: [24, 24, 3], r: 1 },
    { kind: "box", at: [2, -10, 19], size: [20, 20, 3], r: 1.5, group: "cushion", tone: "accent" },
    { kind: "line", points: [[22, -12, 16], [32, -12, 6], [34, -12, 4]], strong: true },
    { kind: "box", at: [30, -10, 3], size: [6, 20, 1.6], r: 0.6, inset: 0.3, group: "rest" },
    { kind: "line", points: [[22, -12, 16], [24, -12, 6]] },
    { kind: "cyl", axis: "y", at: [24, -13, 3], radius: 3, h: 1.6, inset: 0.3 },
    { kind: "line", points: [[22, 12, 16], [32, 12, 6], [34, 12, 4]], strong: true },
    { kind: "line", points: [[22, 12, 16], [24, 12, 6]] },
    { kind: "cyl", axis: "y", at: [24, 11.5, 3], radius: 3, h: 1.6, inset: 0.3 },
    { kind: "line", points: [[-1, 12, 40], [-4, 14, 41]], strong: true, group: "back" },
    { kind: "line", points: [[2, 12, 26], [20, 12, 26]], strong: true },
    { kind: "cyl", axis: "y", at: [4, 12, 14], radius: 14, h: 2, inset: 1.6 },
    { kind: "cyl", axis: "y", at: [4, 14, 14], radius: 11.5, h: 0.8, inset: 0.4 },
    { kind: "cyl", axis: "y", at: [4, 14.8, 14], radius: 2, h: 1, inset: 0.3 },
  ],
  groups: { cushion: { move: [0, 0, 4] }, back: { move: [-4, 0, 1] }, rest: { move: [0, 0, 5] } },
  mark: "cushion",
};

export default figure;
