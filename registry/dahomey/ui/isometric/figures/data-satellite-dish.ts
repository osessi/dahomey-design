import type { Figure, Part, Vec3 } from "../types";

// A dish turned to the sky on its mast, its feed held over the bowl by three arms.
const rimZ = 30;
const feed: Vec3 = [0, 0, 46];
const arms: Part[] = [90, 210, 330].map((deg): Part => {
  const a = (deg * Math.PI) / 180;
  return { kind: "line", points: [[22 * Math.cos(a), 22 * Math.sin(a), rimZ], feed], group: "dish", strong: true };
});
const ring = (r: number, z: number, strong = false): Part => ({
  kind: "line",
  closed: true,
  points: Array.from({ length: 48 }, (_, k): Vec3 => [r * Math.cos((k / 48) * Math.PI * 2), r * Math.sin((k / 48) * Math.PI * 2), z]),
  group: "dish",
  strong,
});

const figure: Figure = {
  slug: "data-satellite-dish",
  title: "Antenne parabolique",
  description: "Une parabole tournée vers le ciel et son boîtier au pied : la parabole se soulève, le capot du boîtier s'ouvre.",
  category: "donnees",
  tags: ["parabole", "satellite", "antenne", "liaison", "télécom", "station"],
  pro: false,
  parts: [
    { kind: "box", at: [-26, -26, -3], size: [52, 52, 3], r: 4 },
    { kind: "box", at: [8, -22, 0], size: [12, 10, 9], r: 1.5 },
    { kind: "box", at: [8, -22, 9], size: [12, 10, 2], r: 1, group: "lid" },
    { kind: "dots", points: [[20, -17, 5]], level: "on", size: 1 },
    { kind: "cyl", at: [0, 0, 0], radius: 7, top: 5, h: 4, inset: 0.8 },
    { kind: "cyl", at: [0, 0, 4], radius: 2.4, h: 16 },
    { kind: "cyl", at: [0, 0, 18], radius: 5, top: 24, h: 12, inset: 0.6, group: "dish", tone: "accent" },
    ring(24, rimZ, true),
    ring(15, rimZ - 4.5),
    ...arms,
    { kind: "sphere", at: feed, radius: 2.6, group: "dish" },
  ],
  groups: { dish: { move: [0, 0, 8] }, lid: { move: [0, 0, 5] } },
  mark: "dish",
};

export default figure;
