import type { Figure, Part } from "../types";

// A long, narrow hull: a lens along x, flared at the gunwale.
const lens: [number, number][] = [];
for (let k = 0; k <= 12; k++) {
  const t = -1 + (2 * k) / 12;
  lens.push([t * 52, 9.5 * Math.sqrt(1 - t * t)]);
}
for (let k = 11; k >= 1; k--) lens.push([lens[k][0], -lens[k][1]]);

/** An oval ripple on the water, centred under the hull. */
const ripple = (rx: number, ry: number, cx = 0): Part => ({
  kind: "line",
  points: Array.from({ length: 40 }, (_, k): [number, number, number] => [cx + rx * Math.cos((k / 40) * 2 * Math.PI), ry * Math.sin((k / 40) * 2 * Math.PI), 0]),
  closed: true,
});

const figure: Figure = {
  slug: "pirogue",
  title: "Pirogue",
  description: "Une pirogue monoxyle sur l'eau calme : au passage du pointeur, elle glisse en avant.",
  category: "afrique",
  tags: ["pirogue", "bateau", "pêche", "lagune", "ganvié", "eau", "bois"],
  pro: false,
  parts: [
    ripple(74, 22, -6),
    ripple(62, 15, -4),
    { kind: "slab", points: lens, z: 0, h: 9, top: 1.2, r: 2, group: "boat" },
    { kind: "box", at: [-24, -8, 5], size: [4, 16, 1.6], r: 0.8, group: "boat" },
    { kind: "box", at: [14, -8, 5], size: [4, 16, 1.6], r: 0.8, group: "boat" },
    { kind: "line", points: [[-34, -3, 7.5], [8, 3, 7.5]], strong: true, group: "boat", tone: "accent" },
    { kind: "slab", points: [[8, 0.5], [20, 1.5], [21, 5.5], [8, 6.5]], z: 7, h: 0.8, r: 1.5, group: "boat", tone: "accent" },
  ],
  groups: { boat: { move: [14, 0, 0] } },
};

export default figure;
