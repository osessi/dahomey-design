import type { Figure } from "../types";

// A laptop open on a video lesson: the play button on the screen, a progress bar, earphones on the desk.
const figure: Figure = {
  slug: "education-laptop-course",
  title: "Cours en ligne",
  description: "Un ordinateur portable ouvert sur une leçon vidéo et ses écouteurs : le bouton lecture avance, l'écran s'ouvre.",
  category: "education",
  tags: ["cours en ligne", "e-learning", "formation", "ordinateur", "vidéo", "éducation", "mooc"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -34, -2], size: [64, 70, 2], r: 4 },
    { kind: "box", at: [-20, -22, 0], size: [32, 44, 2.4], r: 2 },
    { kind: "panel", face: "z", at: 2.5, rect: [-14, -18, 2, 18], r: 1 },
    { kind: "panel", face: "z", at: 2.5, rect: [5, -6, 10, 6], r: 1 },
    { kind: "box", at: [-22, -22, 2], size: [3, 44, 30], r: 2, group: "screen" },
    { kind: "panel", face: "x", at: -19, rect: [-19, 5, 19, 29], r: 1.4, plate: true, group: "screen" },
    { kind: "line", points: [[-18.9, -16, 9], [-18.9, 16, 9]], group: "screen" },
    { kind: "line", points: [[-18.8, -16, 9], [-18.8, -4, 9]], strong: true, tone: "accent", group: "screen" },
    { kind: "slab", points: [[-19, -4], [-19, 4], [-17.5, 0]], z: 14, h: 0.1, group: "play" },
    { kind: "extrude", axis: "x", from: -19, to: -16, profile: [[-4, 13], [-4, 23], [4, 18]], r: 0.6, group: "play", tone: "accent" },
    { kind: "line", points: [[20, 18, 0.5], [24, 10, 0.5], [22, 0, 0.5], [16, -4, 0.5]] },
    { kind: "cyl", at: [16, -4, 0], radius: 2.4, h: 3, inset: 0.3, group: "buds" },
    { kind: "cyl", at: [20, 18, 0], radius: 2.4, h: 3, inset: 0.3, group: "buds" },
  ],
  groups: { play: { move: [4, 0, 0] }, screen: { move: [-4, 0, 3] }, buds: { move: [0, 0, 4] } },
  mark: "play",
};

export default figure;
