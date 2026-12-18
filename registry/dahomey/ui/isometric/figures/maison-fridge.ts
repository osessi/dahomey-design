import type { Figure, Part } from "../types";

const bottle = (y: number, z: number, h: number): Part => ({ kind: "cyl", at: [27, y, z], radius: 2.2, top: 1.2, h, inset: 0.4 });

const figure: Figure = {
  slug: "maison-fridge",
  title: "Réfrigérateur",
  description: "Un réfrigérateur et son freezer : la porte sous le pointeur s'écarte et montre les étagères.",
  category: "maison",
  tags: ["réfrigérateur", "frigo", "cuisine", "électroménager", "freezer", "froid", "aliments"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [30, 34, 80], r: 3 },
    { kind: "panel", face: "x", at: 30, rect: [2, 3, 32, 52], r: 1.5, plate: true },
    { kind: "line", points: [[30, 2, 20], [30, 32, 20]] },
    { kind: "line", points: [[30, 2, 36], [30, 32, 36]] },
    bottle(8, 20, 11),
    bottle(14, 20, 9),
    { kind: "cyl", at: [26, 24, 36], radius: 4, h: 5, inset: 0.5 },
    { kind: "panel", face: "x", at: 30, rect: [2, 56, 32, 78], r: 1.5, plate: true },
    { kind: "box", at: [30, 1, 2], size: [3, 32, 52], r: 1.5, group: "door", tone: "accent" },
    { kind: "line", points: [[33, 5, 34], [33, 5, 46]], strong: true, group: "door" },
    { kind: "box", at: [30, 1, 55], size: [3, 32, 24], r: 1.5, group: "freezer" },
    { kind: "line", points: [[33, 5, 58], [33, 5, 66]], strong: true, group: "freezer" },
  ],
  groups: { door: { move: [6, 26, 0] }, freezer: { move: [6, 26, 0] } },
  mark: "door",
};

export default figure;
