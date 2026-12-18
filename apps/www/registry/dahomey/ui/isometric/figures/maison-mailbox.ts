import type { Figure } from "../types";

const figure: Figure = {
  slug: "maison-mailbox",
  title: "Boîte aux lettres",
  description: "Une boîte aux lettres sur son poteau et un colis : la lettre sort, le drapeau se lève, le colis se soulève.",
  category: "maison",
  tags: ["boîte aux lettres", "courrier", "lettre", "colis", "poste", "facteur", "entrée"],
  pro: false,
  parts: [
    { kind: "cyl", at: [12, 7, 0], radius: 12, h: 1, inset: 0.6 },
    { kind: "box", at: [10, 5, 1], size: [4, 4, 30], r: 0.8, inset: 0.3 },
    { kind: "box", at: [0, 0, 30], size: [28, 14, 7], r: 1 },
    { kind: "cyl", axis: "x", at: [0, 7, 37], radius: 7, h: 28, inset: 0.8 },
    { kind: "box", at: [21, 2, 31], size: [2, 10, 2], r: 0.5, inset: 0.2, group: "letter", tone: "accent" },
    { kind: "box", at: [22, 1, 31], size: [8, 12, 1.2], r: 0.6, inset: 0.3, group: "letter", tone: "accent" },
    { kind: "line", points: [[22, 1, 32.2], [26, 7, 32.2], [30, 1, 32.2]], group: "letter" },
    { kind: "line", points: [[8, 14, 36], [8, 14, 48]], strong: true, group: "flag" },
    { kind: "panel", face: "y", at: 14, rect: [8, 42, 16, 48], r: 0.8, plate: true, strong: true, group: "flag" },
    { kind: "box", at: [24, 18, 0], size: [16, 14, 11], r: 1, group: "parcel" },
    { kind: "line", points: [[32, 18, 11], [32, 32, 11], [32, 32, 0]], group: "parcel" },
  ],
  groups: { letter: { move: [8, 0, 2] }, flag: { move: [0, 0, 6] }, parcel: { move: [0, 0, 5] } },
  mark: "letter",
};

export default figure;
