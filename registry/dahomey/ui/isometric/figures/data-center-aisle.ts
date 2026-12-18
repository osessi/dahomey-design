import type { Figure, Part } from "../types";

/** One rack: a tall cabinet, its units drawn on the face that looks down the aisle (+x). */
function rack(x: number, y: number, group: string, lit: boolean): Part[] {
  const fx = x + 14;
  return [
    { kind: "box", at: [x, y, 0], size: [14, 12, 46], r: 1.5, group, tone: lit ? "accent" : "base" },
    ...[0, 1, 2, 3, 4].map((i): Part => ({ kind: "panel", face: "x", at: fx, rect: [y + 2, 5 + i * 7.5, y + 10, 10 + i * 7.5], r: 0.8, group })),
    { kind: "dots", points: [[fx, y + 3, 42], [fx, y + 5.5, 42]], level: lit ? "on" : "m", size: 1.1, group },
  ];
}

const rows = [0, 32];
const slots = [0, 13, 26];
const racks = rows.flatMap((x, r) => slots.map((y, s) => ({ x, y, id: `r${r}${s}` })));

const figure: Figure = {
  slug: "data-center-aisle",
  title: "Allée de datacenter",
  description: "Deux rangées de baies de part et d'autre d'une allée froide : la baie sous le pointeur se soulève.",
  category: "donnees",
  tags: ["datacenter", "baie", "allée", "serveurs", "hébergement", "cloud"],
  pro: false,
  parts: [
    { kind: "box", at: [-4, -4, -3], size: [54, 47, 3], r: 2 },
    ...[8, 16, 24, 32, 40].map((x): Part => ({ kind: "line", points: [[x, -3, 0], [x, 42, 0]] })),
    ...racks.flatMap((k) => rack(k.x, k.y, k.id, k.id === "r01")),
  ],
  groups: Object.fromEntries(racks.map((k) => [k.id, { move: [0, 0, 9] }])),
  mark: "r01",
  spread: 0.12,
};

export default figure;
