import type { Figure, Part, Vec3 } from "../types";

// A fingerprint reader: a sloped block, a glass pad with ridges, a scan bar and a status light.
const C: [number, number] = [30, 34];
const ridge = (r: number, a0: number, a1: number, z: number): Vec3[] => Array.from({ length: 13 }, (_, k): Vec3 => {
  const a = a0 + ((a1 - a0) * k) / 12;
  return [C[0] + r * Math.cos(a) * 0.8, C[1] + r * Math.sin(a), z];
});

const figure: Figure = {
  slug: "securite-fingerprint-scanner",
  title: "Lecteur d'empreinte",
  description: "Un lecteur d'empreinte digitale et son pavé de verre : la barre de lecture balaie l'empreinte, le voyant s'allume.",
  category: "securite",
  tags: ["empreinte", "biométrie", "authentification", "lecteur", "accès", "identité"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -3], size: [72, 80, 3], r: 4 },
    { kind: "box", at: [0, 0, 0], size: [60, 68, 10], r: 6 },
    { kind: "panel", face: "z", at: 10, rect: [12, 12, 48, 56], r: 10, plate: true },
    ...[4, 8, 12, 16].map((r): Part => ({ kind: "line", points: ridge(r, Math.PI * 1.05, Math.PI * 2.95, 10.1) })),
    { kind: "line", points: ridge(19, Math.PI * 1.2, Math.PI * 1.8, 10.1) },
    { kind: "box", at: [10, 52, 10], size: [40, 3, 2], r: 1.2, group: "scan", tone: "accent" },
    { kind: "cyl", at: [52, 6, 10], radius: 2.2, h: 1, inset: 0.4, group: "led" },
    { kind: "dots", points: [[52, 6, 11]], level: "on", size: 1.3, group: "led" },
  ],
  groups: { scan: { move: [0, -36, 0] }, led: { move: [0, 0, 3] } },
  mark: "scan",
};

export default figure;
