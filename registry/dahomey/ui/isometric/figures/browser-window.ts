import type { Figure, Part } from "../types";

/** A card standing out of the window's face: a thin block and what is drawn on it. */
function card(u0: number, z0: number, u1: number, z1: number, group: string, inner: Part[] = [], tone: "base" | "accent" = "base"): Part[] {
  return [{ kind: "box", at: [6, u0, z0], size: [3, u1 - u0, z1 - z0], r: 1.5, inset: 0.8, group, tone }, ...inner.map((p) => ({ ...p, group }))];
}

const figure: Figure = {
  slug: "browser-window",
  title: "Fenêtre de navigateur",
  description: "Une page web en éclaté : le bloc sous le pointeur se détache de la fenêtre.",
  category: "code",
  tags: ["navigateur", "site web", "page", "interface", "landing", "web", "maquette"],
  pro: false,
  parts: [
    { kind: "box", at: [0, 0, 0], size: [6, 84, 60], r: 3 },
    { kind: "dots", points: [[6, 77, 55], [6, 73, 55], [6, 69, 55]], level: "m", size: 1.3 },
    { kind: "panel", face: "x", at: 6, rect: [12, 52.5, 62, 57.5], r: 2.5 },
    { kind: "line", points: [[6, 3, 50], [6, 81, 50]] },
    ...card(44, 26, 80, 46, "hero", [
      { kind: "line", points: [[9, 76, 41], [9, 56, 41]], strong: true },
      { kind: "line", points: [[9, 76, 36], [9, 62, 36]] },
      { kind: "panel", face: "x", at: 9, rect: [64, 28.5, 76, 32.5], r: 2, strong: true },
    ], "accent"),
    ...card(6, 26, 40, 46, "media", [{ kind: "line", points: [[9, 10, 29], [9, 20, 38], [9, 26, 33], [9, 31, 37], [9, 37, 29]] }]),
    ...card(54, 5, 80, 22, "c1", [{ kind: "line", points: [[9, 76, 17], [9, 60, 17]] }, { kind: "line", points: [[9, 76, 12], [9, 64, 12]] }]),
    ...card(28, 5, 50, 22, "c2", [{ kind: "line", points: [[9, 46, 17], [9, 32, 17]] }, { kind: "line", points: [[9, 46, 12], [9, 36, 12]] }]),
    ...card(6, 5, 24, 22, "c3", [{ kind: "line", points: [[9, 20, 17], [9, 10, 17]] }]),
  ],
  groups: {
    hero: { move: [12, 0, 0] },
    media: { move: [12, 0, 0] },
    c1: { move: [10, 0, 0] },
    c2: { move: [10, 0, 0] },
    c3: { move: [10, 0, 0] },
  },
  mark: "hero",
  spread: 0.2,
};

export default figure;
