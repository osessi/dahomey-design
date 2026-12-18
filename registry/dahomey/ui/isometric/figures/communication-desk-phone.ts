import type { Figure, Part } from "../types";

// A desk telephone: a sloped base with its keypad, the handset on its cradle, and the cord.
const figure: Figure = {
  slug: "communication-desk-phone",
  title: "Téléphone de bureau",
  description: "Un téléphone de bureau, son clavier et son combiné : le combiné se décroche, le cordon suit.",
  category: "communication",
  tags: ["téléphone", "combiné", "appel", "standard", "bureau", "ligne fixe"],
  pro: false,
  parts: [
    { kind: "extrude", axis: "x", from: 0, to: 64, profile: [[0, 0], [56, 0], [56, 8], [0, 20]], r: 3, ridges: [3] },
    { kind: "panel", face: "y", at: 56, rect: [4, 2, 60, 6], r: 1 },
    ...[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c): Part => {
      const y = 28 + r * 7;
      const z = 20 - (y * 12) / 56 + 0.4;
      return { kind: "line", closed: true, points: [[34 + c * 8, y, z], [40 + c * 8, y, z], [40 + c * 8, y + 4.4, z - 0.95], [34 + c * 8, y + 4.4, z - 0.95]] };
    })),
    { kind: "line", closed: true, points: [[8, 30, 13.6], [26, 30, 13.6], [26, 40, 11.5], [8, 40, 11.5]] },
    { kind: "line", points: [[0, 44, 4], [-6, 46, 3], [-10, 40, 3], [-6, 30, 3], [-4, 14, 3]] },
    { kind: "line", points: [[-4, 14, 3], [6, 8, 24]], ends: [null, "handset"] },
    { kind: "box", at: [4, 2, 20], size: [10, 20, 6], r: 3, group: "handset" },
    { kind: "box", at: [6, 4, 26], size: [6, 16, 3], r: 1.5, group: "handset", tone: "accent" },
    { kind: "box", at: [50, 2, 20], size: [10, 20, 6], r: 3, group: "handset" },
    { kind: "box", at: [10, 6, 27], size: [44, 12, 5], r: 2.5, group: "handset", tone: "accent" },
  ],
  groups: { handset: { move: [0, -4, 14] } },
  mark: "handset",
};

export default figure;
