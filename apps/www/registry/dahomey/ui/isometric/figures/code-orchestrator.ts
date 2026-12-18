import type { Figure, Part } from "../types";

// A control plane in the middle of a plinth, four worker nodes around it, each running its containers.
type Node = { id: string; x: number; y: number; pods: number };
const NODES: Node[] = [
  { id: "n0", x: -40, y: -30, pods: 3 },
  { id: "n1", x: 30, y: -38, pods: 2 },
  { id: "n2", x: -38, y: 30, pods: 2 },
  { id: "n3", x: 30, y: 28, pods: 3 },
];

const node = ({ id, x, y, pods }: Node): Part[] => [
  { kind: "box", at: [x - 13, y - 13, 0], size: [26, 26, 6], r: 3 },
  { kind: "panel", face: "x", at: x + 13, rect: [y - 8, 2, y + 8, 4], r: 1 },
  { kind: "dots", points: [[x + 13, y + 10, 3]], level: id === "n3" ? "on" : "m", size: 1.1 },
  ...Array.from({ length: pods }, (_, k): Part => {
    const row = k < 2 ? 0 : 1;
    const col = k % 2;
    return { kind: "box", at: [x - 10 + col * 11, y - 10 + row * 11, 6 + (row ? 0 : 0)], size: [9, 9, row ? 7 : 9], r: 1.5, group: id, tone: id === "n3" && k === 0 ? "accent" : "base" };
  }),
];

const figure: Figure = {
  slug: "code-orchestrator",
  title: "Orchestrateur de conteneurs",
  description: "Un plan de contrôle relié à quatre nœuds qui portent leurs conteneurs : les conteneurs du nœud choisi se soulèvent.",
  category: "code",
  tags: ["orchestration", "kubernetes", "cluster", "nœuds", "conteneurs", "devops"],
  pro: false,
  parts: [
    { kind: "box", at: [-60, -58, -4], size: [116, 112, 4], r: 6 },
    ...NODES.map((n): Part => ({ kind: "line", points: [[0, 0, 0.2], [n.x, n.y, 0.2]] })),
    ...node(NODES[0]),
    ...node(NODES[1]),
    { kind: "cyl", at: [0, 0, 0], radius: 14, h: 6 },
    { kind: "cyl", at: [0, 0, 6], radius: 9, h: 18, group: "plane" },
    { kind: "cyl", at: [0, 0, 24], radius: 11, h: 3, group: "plane", tone: "accent" },
    { kind: "dots", points: [0, 1, 2, 3, 4, 5].map((k) => [9 * Math.cos((k * Math.PI) / 3), 9 * Math.sin((k * Math.PI) / 3), 15]), size: 0.9, level: "off", group: "plane" },
    ...node(NODES[2]),
    ...node(NODES[3]),
  ],
  groups: { plane: { move: [0, 0, 8] }, n0: { move: [0, 0, 8] }, n1: { move: [0, 0, 8] }, n2: { move: [0, 0, 8] }, n3: { move: [0, 0, 8] } },
  mark: "n3",
  spread: 0.2,
};

export default figure;
