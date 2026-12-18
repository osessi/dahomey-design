import type { Figure } from "../types";

const figure: Figure = {
  slug: "fichiers-usb-drive",
  title: "Clé USB",
  description: "Une clé USB et son anneau : le capuchon se retire et découvre le connecteur.",
  category: "fichiers",
  tags: ["clé usb", "stockage", "transfert", "sauvegarde", "support", "mémoire"],
  pro: false,
  parts: [
    { kind: "cyl", at: [-8, 9, 2], radius: 6, h: 2, group: "ring" },
    { kind: "cyl", at: [-8, 9, 4], radius: 3.5, h: 0.4, inset: 0.2, group: "ring" },
    { kind: "box", at: [0, 0, 0], size: [46, 18, 8], r: 3 },
    { kind: "panel", face: "z", at: 8, rect: [10, 4, 34, 14], r: 2, plate: true },
    { kind: "dots", points: [[6, 9, 8]], level: "on", size: 1.4 },
    { kind: "box", at: [46, 3.5, 1.5], size: [12, 11, 5], r: 0.6, inset: 0.5 },
    { kind: "panel", face: "z", at: 6.5, rect: [49, 6, 52, 8.5], r: 0.4 },
    { kind: "panel", face: "z", at: 6.5, rect: [49, 9.5, 52, 12], r: 0.4 },
    { kind: "box", at: [45, 2, 0.5], size: [16, 14, 7], r: 2.5, group: "cap", tone: "accent" },
  ],
  groups: { cap: { move: [16, 0, 0] }, ring: { move: [-3, 0, 2] } },
  mark: "cap",
};

export default figure;
