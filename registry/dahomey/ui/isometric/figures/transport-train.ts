import type { Figure, Part } from "../types";

// A passenger train on its track along x: a locomotive with a sloped nose and one coach behind.
const wheels = (x0: number, g: string): Part[] => [x0 + 8, x0 + 18, x0 + 40, x0 + 50].map((x): Part => ({ kind: "cyl", axis: "y", at: [x, 20, 5], radius: 4, h: 2, inset: 0.6, group: g }));
const windows = (x0: number, n: number, g: string): Part[] => Array.from({ length: n }, (_, k): Part => ({ kind: "panel", face: "y", at: 20, rect: [x0 + 6 + k * 10, 17, x0 + 12 + k * 10, 25], r: 1, group: g }));

const figure: Figure = {
  slug: "transport-train",
  title: "Train de voyageurs",
  description: "Une locomotive au nez profilé et sa voiture sur la voie : la locomotive démarre, la voiture la suit.",
  category: "transport",
  tags: ["train", "rail", "locomotive", "gare", "voyage", "ferroviaire"],
  pro: false,
  parts: [
    ...Array.from({ length: 16 }, (_, k): Part => ({ kind: "box", at: [-62 + k * 10, -4, 0], size: [4, 28, 1.6], r: 0.6, inset: 0.3 })),
    { kind: "line", points: [[-66, 2, 1.8], [96, 2, 1.8]], strong: true },
    { kind: "line", points: [[-66, 18, 1.8], [96, 18, 1.8]], strong: true },
    { kind: "box", at: [-60, 0, 7], size: [58, 20, 26], r: 3, group: "coach" },
    ...windows(-60, 5, "coach"),
    ...wheels(-60, "coach"),
    { kind: "box", at: [-2, 6, 14], size: [2, 8, 10], r: 0.5, inset: 0.2, group: "coach" },
    { kind: "box", at: [0, 0, 7], size: [56, 20, 26], r: 3, group: "loco", tone: "accent" },
    { kind: "extrude", axis: "y", from: 0, to: 20, profile: [[56, 7], [74, 7], [74, 14], [62, 33], [56, 33]], r: 3, group: "loco" },
    { kind: "line", closed: true, points: [[60, 20.1, 22], [68, 20.1, 17], [68, 20.1, 21], [62, 20.1, 29]], group: "loco" },
    ...windows(0, 3, "loco"),
    { kind: "panel", face: "y", at: 20, rect: [40, 9, 48, 29], r: 1, group: "loco" },
    { kind: "panel", face: "x", at: 74, rect: [4, 9, 8, 12], r: 1.2, plate: true, group: "loco" },
    { kind: "panel", face: "x", at: 74, rect: [12, 9, 16, 12], r: 1.2, plate: true, group: "loco" },
    ...wheels(4, "loco"),
  ],
  groups: { loco: { move: [16, 0, 0] }, coach: { move: [16, 0, 0] } },
  mark: "loco",
  spread: 0.7,
};

export default figure;
