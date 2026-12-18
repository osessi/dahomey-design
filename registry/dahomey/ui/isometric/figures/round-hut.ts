import type { Figure, Part } from "../types";

/** A round hut: earth wall, door, thatched cone. */
function hut(cx: number, cy: number, R: number, wall: number, roof: number, group: string, raised = 0): Part[] {
  return [
    { kind: "cyl", at: [cx, cy, raised], radius: R, h: wall, inset: 1 },
    { kind: "panel", face: "x", at: cx + R * 0.985, rect: [cy - R * 0.22, raised, cy + R * 0.22, raised + wall * 0.62], r: 2, plate: true },
    { kind: "cyl", at: [cx, cy, raised + wall - 1], radius: R + 6, top: 0.6, h: roof, inset: 0.4, group, tone: "accent" },
    { kind: "line", points: [[cx, cy, raised + wall - 1 + roof], [cx, cy, raised + wall + roof + 4]], strong: true, group },
  ];
}

const figure: Figure = {
  slug: "round-hut",
  title: "Case ronde et grenier",
  description: "Une case ronde au toit de chaume et son grenier sur pilotis : le toit sous le pointeur se lève.",
  category: "afrique",
  tags: ["case", "hutte", "chaume", "grenier", "village", "maison", "sahel"],
  pro: false,
  parts: [
    { kind: "cyl", at: [14, 0, -2], radius: 50, h: 2 },
    ...hut(-6, -8, 20, 22, 24, "hut"),
    { kind: "cyl", at: [36, 6, 0], radius: 1.4, h: 8 },
    { kind: "cyl", at: [46, 2, 0], radius: 1.4, h: 8 },
    { kind: "cyl", at: [38, 16, 0], radius: 1.4, h: 8 },
    { kind: "cyl", at: [48, 12, 0], radius: 1.4, h: 8 },
    ...hut(42, 9, 10, 15, 15, "granary", 8),
  ],
  groups: { hut: { move: [0, 0, 10] }, granary: { move: [0, 0, 8] } },
  mark: "hut",
};

export default figure;
