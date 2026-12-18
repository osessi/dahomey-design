import type { Figure, Part } from "../types";

// An agent workflow: a trigger, an agent block, two tools and an output, linked by tethered wires.
type N = { id: string; x: number; y: number; w: number; h: number; accent?: boolean };
const NODES: N[] = [
  { id: "trigger", x: 0, y: -60, w: 20, h: 8 },
  { id: "agent", x: 0, y: -20, w: 28, h: 14, accent: true },
  { id: "tool1", x: -36, y: 20, w: 18, h: 8 },
  { id: "tool2", x: 30, y: 10, w: 18, h: 8 },
  { id: "output", x: 0, y: 46, w: 22, h: 8 },
];
const at = (id: string) => NODES.find((n) => n.id === id)!;
const wire = (a: string, b: string): Part => {
  const A = at(a);
  const B = at(b);
  return { kind: "line", points: [[A.x, A.y, A.h], [B.x, B.y, B.h]], ends: [A.id, B.id] };
};

const figure: Figure = {
  slug: "ia-agent-workflow",
  title: "Flux d'agent",
  description: "Un agent relié à son déclencheur, à deux outils et à sa sortie : le bloc sous le pointeur se lève, ses fils le suivent.",
  category: "ia",
  tags: ["agent", "workflow", "outils", "automatisation", "orchestration", "ia"],
  pro: false,
  parts: [
    { kind: "box", at: [-60, -76, -3], size: [112, 140, 3], r: 6 },
    wire("trigger", "agent"),
    wire("agent", "tool1"),
    wire("agent", "tool2"),
    wire("tool1", "output"),
    wire("tool2", "output"),
    ...NODES.flatMap((n): Part[] => [
      { kind: "box", at: [n.x - n.w / 2, n.y - n.w / 2, 0], size: [n.w, n.w, n.h], r: 3, group: n.id, tone: n.accent ? "accent" : "base" },
      ...(n.accent ? [{ kind: "dots", points: [[n.x + n.w / 2, n.y - 4, 8], [n.x + n.w / 2, n.y + 4, 8]], level: "on", size: 1.6, group: n.id } as Part] : []),
    ]),
  ],
  groups: Object.fromEntries(NODES.map((n) => [n.id, { move: [0, 0, 10] }])),
  mark: "agent",
};

export default figure;
