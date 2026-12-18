import type { Figure } from "../types";

// A secured door facing +y: a frame, a sliding door, a badge reader on the wall and a badge on its lanyard.
const figure: Figure = {
  slug: "securite-badge-reader",
  title: "Accès par badge",
  description: "Une porte sécurisée et son lecteur de badge : le badge vient se poser sur le lecteur, la porte coulisse.",
  category: "securite",
  tags: ["badge", "contrôle d'accès", "porte", "lecteur", "carte", "entrée"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -8, -2], size: [110, 40, 2], r: 3 },
    { kind: "box", at: [0, 0, 0], size: [90, 6, 76], r: 1.5 },
    { kind: "panel", face: "y", at: 6, rect: [10, 0, 46, 64], r: 1, plate: true },
    { kind: "box", at: [10, 6, 0], size: [36, 3, 64], r: 1.5, group: "door" },
    { kind: "panel", face: "y", at: 9, rect: [14, 34, 42, 58], r: 1.5, group: "door" },
    { kind: "box", at: [38, 9, 28], size: [2, 3, 10], r: 0.8, group: "door" },
    { kind: "box", at: [56, 6, 32], size: [12, 4, 18], r: 2 },
    { kind: "panel", face: "y", at: 10, rect: [59, 36, 65, 44], r: 2 },
    { kind: "dots", points: [[62, 10, 47]], level: "on", size: 1.3 },
    { kind: "line", points: [[70, 18, 64], [76, 22, 44]], ends: [null, "badge"] },
    { kind: "line", points: [[82, 18, 64], [78, 22, 44]], ends: [null, "badge"] },
    { kind: "box", at: [70, 22, 26], size: [14, 1.2, 18], r: 2, group: "badge", tone: "accent" },
    { kind: "panel", face: "y", at: 23.3, rect: [73, 34, 81, 41], r: 1, group: "badge" },
    { kind: "line", points: [[73, 23.3, 30], [81, 23.3, 30]], group: "badge" },
  ],
  groups: { badge: { move: [-9, -10, 8] }, door: { move: [-28, 0, 0] } },
  mark: "badge",
};

export default figure;
