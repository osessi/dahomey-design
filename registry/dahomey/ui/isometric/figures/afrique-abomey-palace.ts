import type { Figure, Part } from "../types";

/**
 * A palace hall: a long earth wall with relief niches, posts holding a deep hipped
 * roof that comes down low over a veranda.
 */
function hall(x: number, y: number, w: number, d: number, g: string, accent: boolean): Part[] {
  const niches: Part[] = [];
  for (let u = y + 4; u + 7 <= y + d - 3; u += 10) niches.push({ kind: "panel", face: "x", at: x + w, rect: [u, 4, u + 7, 11], r: 0.6, plate: true });
  const posts: Part[] = [];
  for (let u = y + 2; u <= y + d - 2 + 0.01; u += (d - 4) / 4) posts.push({ kind: "cyl", at: [x + w + 6, u, 0], radius: 0.8, h: 13, inset: 0.2 });
  return [
    { kind: "box", at: [x, y, 0], size: [w, d, 14], r: 1 },
    ...niches,
    ...posts,
    { kind: "taper", at: [x - 3, y - 3, 12], size: [w + 12, d + 6, 13], top: [4, d - 12], r: 1.5, group: g, tone: accent ? "accent" : "base" },
  ];
}

// The compound wall in front: two earth runs either side of the gate, each with relief plaques.
function wall(y0: number, y1: number): Part[] {
  const plaques: Part[] = [];
  for (let u = y0 + 3; u + 8 <= y1 - 2; u += 11)
    plaques.push(
      { kind: "panel", face: "x", at: 47, rect: [u, 2.5, u + 8, 8.5], r: 0.6, plate: true, group: "reliefs" },
      { kind: "panel", face: "x", at: 47, rect: [u + 2, 4, u + 6, 7], r: 0.6, group: "reliefs" },
    );
  return [{ kind: "box", at: [43, y0, 0], size: [4, y1 - y0, 11], r: 0.8 }, ...plaques];
}

const figure: Figure = {
  slug: "afrique-abomey-palace",
  title: "Palais royaux d'Abomey",
  description: "Deux salles des palais royaux d'Abomey et le mur d'enceinte à bas-reliefs : le toit sous le pointeur se lève.",
  category: "afrique",
  tags: ["abomey", "palais royaux", "dahomey", "bénin", "patrimoine", "unesco", "architecture", "bas-relief"],
  pro: false,
  parts: [
    { kind: "box", at: [-28, -8, -2], size: [80, 108, 2], r: 3 },
    { kind: "box", at: [-28, -8, 0], size: [3, 108, 11], r: 1 },
    ...hall(-20, 0, 16, 40, "h0", false),
    ...hall(-20, 52, 16, 40, "h1", true),
    ...wall(-8, 38),
    { kind: "box", at: [42, 37, 11], size: [6, 3, 4], r: 0.6 },
    { kind: "box", at: [42, 54, 11], size: [6, 3, 4], r: 0.6 },
    ...wall(54, 100),
  ],
  groups: { h0: { move: [0, 0, 9] }, h1: { move: [0, 0, 9] }, reliefs: { move: [4, 0, 0] } },
  mark: "h1",
};

export default figure;
