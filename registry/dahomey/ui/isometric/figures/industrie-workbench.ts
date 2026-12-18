import type { Figure, Part } from "../types";

const leg = (x: number, y: number): Part => ({ kind: "box", at: [x, y, 0], size: [3, 3, 28], r: 0.8, inset: 0.4 });

const figure: Figure = {
  slug: "industrie-workbench",
  title: "Établi et étau",
  description: "Un établi avec son étau et son panneau à outils : les mors s'ouvrent, le marteau se décroche, le tiroir sort.",
  category: "industrie",
  tags: ["établi", "étau", "outils", "atelier", "bricolage", "menuiserie", "marteau"],
  pro: false,
  parts: [
    { kind: "box", at: [-3, 0, 28], size: [3, 70, 40], r: 1 },
    { kind: "dots", points: [8, 18, 38, 64].flatMap((y) => [34, 46, 58, 64].map((z): [number, number, number] => [0, y, z])), level: "off", size: 0.8 },
    { kind: "line", points: [[0, 10, 60], [0, 10, 40]], strong: true, group: "hammer" },
    { kind: "box", at: [0, 6, 58], size: [3, 9, 4], r: 1, group: "hammer" },
    { kind: "line", points: [[0, 28, 62], [0, 28, 38]], strong: true },
    { kind: "line", points: [[0, 25, 62], [0, 31, 62], [0, 30, 58], [0, 26, 58], [0, 25, 62]] },
    { kind: "line", points: [[0, 46, 40], [0, 56, 60], [0, 60, 58], [0, 50, 38], [0, 46, 40]] },
    leg(1, 1),
    leg(1, 66),
    leg(37, 1),
    { kind: "box", at: [0, 0, 28], size: [40, 70, 4], r: 1.5 },
    { kind: "box", at: [24, 20, 20], size: [16, 26, 8], r: 1, group: "drawer" },
    { kind: "panel", face: "x", at: 40, rect: [29, 23, 37, 25], r: 1, strong: true, group: "drawer" },
    leg(37, 66),
    { kind: "box", at: [26, 52, 32], size: [10, 6, 8], r: 1 },
    { kind: "box", at: [26, 59, 32], size: [10, 6, 8], r: 1, group: "jaw", tone: "accent" },
    { kind: "line", points: [[31, 65, 36], [31, 72, 36]], strong: true, group: "jaw" },
    { kind: "line", points: [[31, 72, 33], [31, 72, 39]], strong: true, group: "jaw" },
  ],
  groups: { hammer: { move: [6, 0, 2] }, drawer: { move: [12, 0, 0] }, jaw: { move: [0, 6, 0] } },
  mark: "jaw",
};

export default figure;
