import type { Figure, Part } from "../types";

/** A turbine: a tapered mast, the nacelle along x, three blades in the plane facing the wind (+x). */
function turbine(x: number, y: number, s: number, g: string, accent: boolean): Part[] {
  const H = 70 * s;
  const L = 30 * s;
  const blades: Part[] = [90, 210, 330].map((deg): Part => {
    const a = (deg * Math.PI) / 180;
    const c = Math.cos(a);
    const d = Math.sin(a);
    const w = 2.2 * s;
    return {
      kind: "extrude",
      axis: "x",
      from: x + 6 * s,
      to: x + 7.2 * s,
      profile: [
        [y - d * w, H + c * w],
        [y + c * L - d * 0.6, H + d * L + c * 0.6],
        [y + d * w, H - c * w],
      ],
      r: 0.5,
      group: g,
      tone: accent ? "accent" : "base",
    };
  });
  return [
    { kind: "cyl", at: [x, y, 0], radius: 2.6 * s, top: 1.4 * s, h: H, inset: 0.3 },
    { kind: "cyl", axis: "x", at: [x - 5 * s, y, H], radius: 2.6 * s, h: 10 * s, inset: 0.4 },
    ...blades,
    { kind: "cyl", axis: "x", at: [x + 5 * s, y, H], radius: 2 * s, top: 0.6, h: 3.4 * s, inset: 0.3, group: g },
  ];
}

const figure: Figure = {
  slug: "energie-wind-turbine",
  title: "Éoliennes",
  description: "Deux éoliennes sur une colline, pales face au vent : le rotor sous le pointeur prend le vent.",
  category: "energie",
  tags: ["éolienne", "vent", "énergie renouvelable", "électricité", "parc éolien", "énergie", "rotor"],
  pro: false,
  parts: [
    { kind: "cyl", at: [-4, 4, -2], radius: 40, h: 2 },
    ...turbine(6, -12, 1, "t1", true),
    ...turbine(-18, 22, 0.7, "t0", false),
  ],
  groups: { t1: { move: [4, 0, 0] }, t0: { move: [4, 0, 0] } },
  mark: "t1",
};

export default figure;
