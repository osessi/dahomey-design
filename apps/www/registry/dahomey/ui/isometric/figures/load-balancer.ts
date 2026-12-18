import type { Figure, Part } from "../types";

// A balancer on a plinth at the back, fanning requests out to three servers in front.
const servers = [0, 1, 2].map((i) => ({ id: `s${i}`, y: i * 24 }));

const figure: Figure = {
  slug: "load-balancer",
  title: "Répartiteur de charge",
  description: "Un répartiteur de charge envoie le trafic vers trois serveurs : celui sous le pointeur se soulève, son câble suit.",
  category: "donnees",
  tags: ["répartiteur", "load balancer", "trafic", "serveurs", "scalabilité", "réseau"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -6, -3], size: [70, 72, 3], r: 3 },
    { kind: "box", at: [0, 14, 0], size: [16, 32, 14], r: 2 },
    { kind: "box", at: [0, 12, 14], size: [18, 36, 8], r: 2, group: "lb", tone: "accent" },
    { kind: "panel", face: "x", at: 18, rect: [16, 16, 44, 19.5], r: 1.5, group: "lb" },
    { kind: "dots", points: [[18, 46, 18], [18, 43.5, 18]], level: "on", size: 1.1, group: "lb" },
    ...servers.map((s): Part => ({ kind: "line", points: [[18, 30, 17], [44, s.y + 6, 13]], ends: ["lb", s.id], strong: true })),
    ...servers.flatMap((s): Part[] => [
      { kind: "box", at: [40, s.y, 0], size: [16, 12, 13], r: 1.5, group: s.id },
      { kind: "panel", face: "x", at: 56, rect: [s.y + 2, 3, s.y + 10, 6], r: 1, group: s.id },
      { kind: "panel", face: "x", at: 56, rect: [s.y + 2, 7.5, s.y + 10, 10.5], r: 1, group: s.id },
      { kind: "dots", points: [[56, s.y + 2.5, 1.6]], level: "m", size: 0.9, group: s.id },
    ]),
  ],
  groups: { lb: { move: [0, 0, 7] }, s0: { move: [0, 0, 8] }, s1: { move: [0, 0, 8] }, s2: { move: [0, 0, 8] } },
  mark: "lb",
};

export default figure;
