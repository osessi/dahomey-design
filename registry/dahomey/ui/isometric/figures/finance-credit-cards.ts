import type { Figure, Part, Vec3 } from "../types";

// Three bank cards dropped on each other, each turned a little; chip and contactless waves on top.
const W = 86;
const H = 54;
const card = (cx: number, cy: number, deg: number, z: number, g: string, top: boolean, accent = false): Part[] => {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  const T = (u: number, v: number): [number, number] => [cx + u * c - v * s, cy + u * s + v * c];
  const P = (u: number, v: number): Vec3 => [...T(u, v), z + 1.2];
  const rect = (u0: number, v0: number, u1: number, v1: number): [number, number][] => [T(u0, v0), T(u1, v0), T(u1, v1), T(u0, v1)];
  const marks: Part[] = top
    ? [
        { kind: "slab", points: rect(-32, -12, -18, 0), z: z + 1.2, h: 0.5, r: 1, group: g },
        { kind: "line", points: [P(-27, -12), P(-27, 0)], group: g },
        ...[5, 8, 11].map((r): Part => ({ kind: "line", points: Array.from({ length: 7 }, (_, k) => {
          const a = -0.7 + (1.4 * k) / 6;
          return P(-8 + r * Math.cos(a), -6 + r * Math.sin(a));
        }), group: g })),
        { kind: "line", points: [P(-32, 12), P(-4, 12)], group: g },
        { kind: "line", points: [P(-32, 17), P(-16, 17)], group: g },
        { kind: "cyl", at: [...T(26, 13), z + 1.2] as Vec3, radius: 5, h: 0.4, inset: 0.6, group: g },
        { kind: "cyl", at: [...T(32, 13), z + 1.2] as Vec3, radius: 5, h: 0.4, inset: 0.6, group: g },
      ]
    : [{ kind: "line", points: [P(-36, -14), P(36, -14)], group: g }];
  return [{ kind: "slab", points: rect(-W / 2, -H / 2, W / 2, H / 2), z, h: 1.2, r: 4, group: g, tone: accent ? "accent" : "base" }, ...marks];
};

const figure: Figure = {
  slug: "finance-credit-cards",
  title: "Cartes bancaires",
  description: "Trois cartes bancaires posées l'une sur l'autre : la carte sous le pointeur se soulève et glisse de la pile.",
  category: "finance",
  tags: ["carte bancaire", "paiement", "sans contact", "puce", "banque", "crédit"],
  pro: false,
  parts: [...card(40, 50, -14, 0, "c0", false), ...card(52, 40, 6, 4, "c1", false, true), ...card(46, 58, 18, 8, "c2", true)],
  groups: { c0: { move: [0, 0, 4] }, c1: { move: [-14, -10, 6] }, c2: { move: [8, 8, 10] } },
  mark: "c2",
};

export default figure;
