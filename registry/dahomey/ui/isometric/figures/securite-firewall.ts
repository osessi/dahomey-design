import type { Figure, Part } from "../types";

// A brick firewall along x with a guarded gate; data packets queue on the near side, one passes.
const bricks: Part[] = [];
for (let row = 0; row < 5; row++)
  for (let i = -1; i < 7; i++) {
    const x = i * 18 + (row % 2 ? 9 : 0);
    // Clip to the wall (0..108) and leave the gate (44..64) open.
    for (const [a, b] of [[Math.max(0, x), Math.min(44, x + 17)], [Math.max(64, x), Math.min(108, x + 17)]])
      if (b - a > 3) bricks.push({ kind: "box", at: [a, 0, row * 9], size: [b - a, 12, 8.4], r: 1.2, inset: 0.6 });
  }

const figure: Figure = {
  slug: "securite-firewall",
  title: "Pare-feu",
  description: "Un mur de briques et sa porte gardée : le paquet autorisé franchit la porte, celui qui est bloqué recule.",
  category: "securite",
  tags: ["pare-feu", "réseau", "filtrage", "paquets", "cybersécurité", "trafic"],
  pro: false,
  parts: [
    { kind: "box", at: [-10, -34, -3], size: [128, 84, 3], r: 4 },
    { kind: "box", at: [48, -24, 0], size: [10, 10, 10], r: 2, group: "passed" },
    ...bricks,
    { kind: "box", at: [44, -1, 0], size: [2, 14, 46], r: 0.8 },
    { kind: "box", at: [62, -1, 0], size: [2, 14, 46], r: 0.8 },
    { kind: "box", at: [44, -1, 44], size: [20, 14, 3], r: 1, tone: "accent" },
    { kind: "box", at: [20, 24, 0], size: [10, 10, 10], r: 2, group: "blocked" },
    { kind: "line", points: [[18, 22, 12], [32, 36, 12]], strong: true, group: "blocked" },
    { kind: "box", at: [48, 26, 0], size: [10, 10, 10], r: 2, group: "allowed", tone: "accent" },
    { kind: "box", at: [76, 28, 0], size: [10, 10, 10], r: 2, group: "queued" },
  ],
  groups: { allowed: { move: [0, -14, 0] }, blocked: { move: [0, 8, 0] }, passed: { move: [0, -8, 0] }, queued: { move: [-6, 0, 0] } },
  mark: "allowed",
};

export default figure;
