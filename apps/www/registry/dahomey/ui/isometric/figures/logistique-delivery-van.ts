import type { Figure, Part } from "../types";

const wheel = (x: number, y: number): Part => ({ kind: "cyl", axis: "y", at: [x, y, 6], radius: 6, h: 3.5, inset: 1.2 });

const figure: Figure = {
  slug: "logistique-delivery-van",
  title: "Fourgonnette de livraison",
  description: "Une fourgonnette à porte latérale : la porte coulisse et le colis posé à côté se soulève sous le pointeur.",
  category: "logistique",
  tags: ["fourgonnette", "utilitaire", "livraison", "colis", "dernier kilomètre", "van"],
  pro: false,
  parts: [
    wheel(10, -2),
    wheel(46, -2),
    { kind: "box", at: [0, 0, 5], size: [44, 24, 25], r: 3 },
    { kind: "extrude", axis: "y", from: 0.5, to: 23.5, profile: [[42, 5], [58, 5], [58, 15], [52, 18], [44, 30], [42, 30]], r: 2 },
    { kind: "line", points: [[52, 23.5, 18], [44.5, 23.5, 29]], strong: true },
    { kind: "panel", face: "y", at: 23.5, rect: [44.5, 17, 50.5, 27], r: 1.2, plate: true },
    { kind: "panel", face: "y", at: 24, rect: [24, 8, 40, 27], r: 1.2 },
    { kind: "panel", face: "y", at: 24, rect: [25, 8, 40, 27], r: 1.2, plate: true, strong: true, group: "door" },
    { kind: "line", points: [[27, 24, 17], [30, 24, 17]], group: "door", strong: true },
    { kind: "panel", face: "x", at: 58, rect: [3, 8, 7, 11], r: 1 },
    { kind: "panel", face: "x", at: 58, rect: [17, 8, 21, 11], r: 1 },
    wheel(10, 24),
    wheel(46, 24),
    { kind: "box", at: [20, 34, 0], size: [12, 12, 10], r: 1, group: "parcel", tone: "accent" },
    { kind: "line", points: [[26, 34, 10], [26, 46, 10]], group: "parcel" },
  ],
  groups: { door: { move: [-12, 0, 0] }, parcel: { move: [0, 0, 9] } },
  mark: "parcel",
};

export default figure;
