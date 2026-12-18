import type { Figure, Part } from "../types";

const wheel = (x: number, y: number): Part => ({ kind: "cyl", axis: "y", at: [x, y, 6], radius: 6, h: 4, group: "truck" });
const dash = (x: number): Part => ({ kind: "line", points: [[x, 46, 0], [x + 10, 46, 0]] });

const figure: Figure = {
  slug: "delivery-truck",
  title: "Camion de livraison",
  description: "Un camion de livraison sur sa voie : il avance quand le pointeur passe dessus.",
  category: "logistique",
  tags: ["camion", "livraison", "transport", "fret", "logistique", "route", "dernier kilomètre"],
  pro: false,
  parts: [
    dash(-20),
    dash(4),
    dash(28),
    dash(52),
    dash(76),
    wheel(12, -3),
    wheel(60, -3),
    { kind: "box", at: [0, 0, 7], size: [52, 30, 32], r: 2, group: "truck" },
    { kind: "panel", face: "y", at: 30, rect: [6, 14, 30, 32], r: 1.5, group: "truck", tone: "accent", plate: true },
    { kind: "box", at: [53, 2, 7], size: [18, 26, 22], r: 3, group: "truck", tone: "accent" },
    { kind: "panel", face: "x", at: 71, rect: [5, 18, 21, 26], r: 1.5, group: "truck", plate: true },
    { kind: "panel", face: "y", at: 28, rect: [57, 18, 66, 26], r: 1.5, group: "truck", plate: true },
    wheel(12, 28),
    wheel(60, 26),
  ],
  groups: { truck: { move: [16, 0, 0] } },
};

export default figure;
