import type { Figure, Part, Vec3 } from "../types";

// A studio microphone in its shock mount on a desk stand, with headphones resting beside it.
const hoop = (cx: number, cy: number, cz: number, r: number, plane: "xz" | "yz" | "xy"): Vec3[] =>
  Array.from({ length: 32 }, (_, k): Vec3 => {
    const a = (k / 32) * Math.PI * 2;
    const u = r * Math.cos(a);
    const v = r * Math.sin(a);
    return plane === "xz" ? [cx + u, cy, cz + v] : plane === "yz" ? [cx, cy + u, cz + v] : [cx + u, cy + v, cz];
  });

const figure: Figure = {
  slug: "communication-podcast-mic",
  title: "Micro de podcast",
  description: "Un micro de studio sur son pied et un casque posé à côté : le micro se lève vers la voix, le casque se soulève.",
  category: "communication",
  tags: ["podcast", "micro", "studio", "enregistrement", "voix", "casque"],
  pro: false,
  parts: [
    { kind: "box", at: [-30, -24, -3], size: [96, 60, 3], r: 4 },
    { kind: "cyl", at: [0, 0, 0], radius: 12, h: 3, inset: 1 },
    { kind: "cyl", at: [0, 0, 3], radius: 1.6, h: 22, group: "mic" },
    { kind: "line", closed: true, points: hoop(0, 0, 38, 10, "yz"), strong: true, group: "mic" },
    { kind: "line", points: [[0, -10, 38], [0, -10, 25], [0, 10, 25], [0, 10, 38]], group: "mic" },
    { kind: "cyl", at: [0, 0, 26], radius: 6.5, h: 26, rings: [[24, 6.5], [27, 4]], group: "mic", tone: "accent" },
    ...[34, 40, 46].map((z): Part => ({ kind: "line", points: hoop(0, 0, z, 6.6, "xy").slice(28).concat(hoop(0, 0, z, 6.6, "xy").slice(0, 13)), group: "mic" })),
    { kind: "cyl", axis: "y", at: [38, 2, 8], radius: 8, h: 5, inset: 1, group: "phones" },
    { kind: "cyl", axis: "y", at: [38, 22, 8], radius: 8, h: 5, inset: 1, group: "phones" },
    { kind: "line", points: Array.from({ length: 11 }, (_, k): Vec3 => {
      const a = Math.PI * (k / 10);
      return [38, 14.5 - 12 * Math.cos(a), 8 + 14 * Math.sin(a)];
    }), strong: true, group: "phones" },
  ],
  groups: { mic: { move: [0, 0, 8] }, phones: { move: [0, 0, 8] } },
  mark: "mic",
};

export default figure;
