import type { Figure, Part, Vec3 } from "../types";

// A desk globe: the base, the half meridian holding the axis, the ball with its lines of latitude.
const meridian: Vec3[] = Array.from({ length: 19 }, (_, k): Vec3 => {
  const a = -Math.PI / 2 + (k / 18) * Math.PI;
  return [20 * Math.cos(a) * 0.707, -20 * Math.cos(a) * 0.707, 34 + 20 * Math.sin(a)];
});

const lat = (z: number, r: number): Part => ({
  kind: "line",
  points: Array.from({ length: 25 }, (_, k): Vec3 => {
    const a = -Math.PI * 0.25 + (k / 24) * Math.PI;
    return [r * Math.cos(a), r * Math.sin(a), z];
  }),
  group: "globe",
});

const figure: Figure = {
  slug: "education-globe",
  title: "Globe terrestre",
  description: "Un globe de bureau sur son pied et son méridien : le globe se soulève, la boussole posée à côté s'oriente.",
  category: "education",
  tags: ["globe", "géographie", "monde", "terre", "école", "éducation", "carte"],
  pro: false,
  parts: [
    { kind: "box", at: [-28, -28, -2], size: [62, 60, 2], r: 4 },
    { kind: "cyl", at: [0, 0, 0], radius: 12, top: 10, h: 3, inset: 0.6 },
    { kind: "cyl", at: [0, 0, 3], radius: 2, top: 1.4, h: 10, inset: 0.3 },
    { kind: "line", points: meridian, strong: true },
    { kind: "sphere", at: [0, 0, 34], radius: 18, group: "globe", tone: "accent" },
    lat(34, 18),
    lat(43, 15.6),
    lat(25, 15.6),
    { kind: "line", points: [[-4, 6, 48], [2, 8, 46], [6, 4, 40], [4, -2, 36]], group: "globe" },
    { kind: "cyl", at: [22, 20, 0], radius: 6, h: 2.4, inset: 0.6, group: "compass" },
    { kind: "line", points: [[19, 23, 2.6], [25, 17, 2.6]], strong: true, group: "compass" },
  ],
  groups: { globe: { move: [0, 0, 5] }, compass: { move: [0, 0, 4] } },
  mark: "globe",
};

export default figure;
