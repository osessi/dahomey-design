import type { Figure, Part } from "../types";

const leg = (x: number, y: number, h: number): Part => ({ kind: "cyl", at: [x, y, 0], radius: 1.2, h, inset: 0.3 });

/** A chair facing the table; `side` -1 sits on the far side (back at low x), 1 on the near side. */
function chair(side: -1 | 1, y: number, g: string): Part[] {
  const x0 = side < 0 ? -18 : 46;
  const back = side < 0 ? x0 : x0 + 12;
  const out: Part[] = [leg(x0 + 2, y + 2, 13), leg(x0 + 12, y + 2, 13)];
  const seat: Part = { kind: "box", at: [x0, y, 13], size: [14, 14, 2.5], r: 1.5, group: g };
  const rest: Part = { kind: "box", at: [back, y, 13], size: [2, 14, 20], r: 1, group: g };
  out.forEach((p) => (p.group = g));
  const front: Part[] = [leg(x0 + 2, y + 12, 13), leg(x0 + 12, y + 12, 13)].map((p) => ({ ...p, group: g }));
  return side < 0 ? [...out, rest, ...front, seat] : [...out, ...front, seat, rest];
}

const figure: Figure = {
  slug: "maison-dining-table",
  title: "Table à manger",
  description: "Une table à manger, quatre chaises et un bouquet : la chaise sous le pointeur recule, le vase se soulève.",
  category: "maison",
  tags: ["table", "salle à manger", "chaise", "repas", "famille", "meuble", "salon"],
  pro: false,
  parts: [
    ...chair(-1, 6, "c0"),
    ...chair(-1, 38, "c1"),
    leg(3, 3, 24),
    leg(39, 3, 24),
    leg(3, 55, 24),
    leg(39, 55, 24),
    { kind: "box", at: [0, 0, 24], size: [42, 58, 3], r: 2 },
    { kind: "cyl", at: [21, 29, 27], radius: 3.5, top: 2.5, h: 9, inset: 0.4, group: "vase", tone: "accent" },
    { kind: "sphere", at: [21, 29, 40], radius: 5, group: "vase" },
    ...chair(1, 6, "c2"),
    ...chair(1, 38, "c3"),
  ],
  groups: { c0: { move: [-8, 0, 0] }, c1: { move: [-8, 0, 0] }, c2: { move: [8, 0, 0] }, c3: { move: [8, 0, 0] }, vase: { move: [0, 0, 6] } },
  mark: "vase",
};

export default figure;
