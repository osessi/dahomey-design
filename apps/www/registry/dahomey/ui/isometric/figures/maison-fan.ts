import type { Figure, Part, Vec3 } from "../types";

// Five blades in the plane of the cage, seen from the front.
const blades: Part[] = [0, 72, 144, 216, 288].map((deg) => {
  const a = (deg * Math.PI) / 180;
  const p = (r: number, da: number): Vec3 => [8.3, r * Math.cos(a + da), 62 + r * Math.sin(a + da)];
  return { kind: "line", points: [p(3, 0), p(12, -0.25), p(13, 0.2), p(3, 0.35)], closed: true, group: "head" };
});

const breeze = (y: number, z: number): Part => ({
  kind: "line",
  points: Array.from({ length: 8 }, (_, k): Vec3 => [20 + k * 4, y, z + Math.sin(k * 1.2) * 2]),
  group: "air",
});

const figure: Figure = {
  slug: "maison-fan",
  title: "Ventilateur sur pied",
  description: "Un ventilateur sur pied qui souffle : la tête se relève, le souffle part vers l'avant.",
  category: "maison",
  tags: ["ventilateur", "air", "chaleur", "été", "fraîcheur", "salon", "électroménager"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, 0], radius: 14, top: 12, h: 3, inset: 0.8 },
    { kind: "cyl", at: [0, 0, 3], radius: 1.6, h: 52, inset: 0.3 },
    { kind: "cyl", axis: "x", at: [-9, 0, 62], radius: 5, top: 4, h: 10, group: "head" },
    { kind: "cyl", axis: "x", at: [5, 0, 62], radius: 17, h: 3, inset: 0.6, group: "head", tone: "accent" },
    ...blades,
    { kind: "dots", points: [[8.4, 0, 62]], size: 2, group: "head" },
    breeze(-8, 66),
    breeze(4, 58),
    breeze(10, 70),
  ],
  groups: { head: { move: [0, 0, 6] }, air: { move: [10, 0, 0] } },
  mark: "head",
};

export default figure;
