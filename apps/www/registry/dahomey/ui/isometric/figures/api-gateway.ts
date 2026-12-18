import type { Figure, Part } from "../types";

// A gate on a lane: a booth, a barrier, and requests queued on the road toward it.
const requests = [0, 1, 2].map((i) => ({ id: `q${i}`, x: -10 - i * 15 }));

const figure: Figure = {
  slug: "api-gateway",
  title: "Passerelle d'API",
  description: "Une passerelle d'API comme une barrière de péage : la barrière se lève, la requête sous le pointeur avance.",
  category: "code",
  tags: ["api", "passerelle", "gateway", "requête", "authentification", "quota"],
  pro: false,
  parts: [
    { kind: "box", at: [-56, -14, -3], size: [112, 52, 3], r: 3 },
    ...[-42, -26, -10, 6, 22, 38].map((x): Part => ({ kind: "line", points: [[x, 16, 0], [x + 8, 16, 0]] })),
    { kind: "box", at: [0, -12, 0], size: [16, 14, 22], r: 2 },
    { kind: "panel", face: "x", at: 16, rect: [-9, 10, -1, 18], r: 1.5, plate: true },
    { kind: "taper", at: [-2, -14, 22], size: [20, 18, 4], top: [16, 14], r: 2 },
    { kind: "cyl", at: [12, 6, 0], radius: 2.5, h: 12 },
    { kind: "box", at: [10.5, 6, 10], size: [3, 30, 3], r: 1.4, inset: 0.6, group: "bar", tone: "accent" },
    ...[12, 20, 28].map((y): Part => ({ kind: "line", points: [[13.5, y, 10.5], [13.5, y + 4, 12.5]], group: "bar" })),
    ...requests.map((q, i): Part => ({ kind: "box", at: [q.x, 12, 0], size: [10, 10, 10], r: 2, group: q.id, tone: i === 0 ? "base" : "base" })),
    { kind: "dots", points: [[16, -3, 20]], level: "on", size: 1.2 },
  ],
  groups: { bar: { move: [0, 0, 12] }, q0: { move: [16, 0, 0] }, q1: { move: [8, 0, 0] }, q2: { move: [8, 0, 0] } },
  mark: "bar",
  spread: 0.3,
};

export default figure;
