import type { Figure, Part, Vec3 } from "../types";

const Z = 52; // height of the platform
const R = 18; // its radius

// Pendants hang from the rim on its visible side; each sways on its chain.
const hung = [-40, -10, 20, 50, 80, 110, 140].map((deg, i) => {
  const a = (deg * Math.PI) / 180;
  const top: Vec3 = [R * Math.cos(a), R * Math.sin(a), Z];
  return { i, top };
});

const pendants: Part[] = hung.flatMap(({ i, top }): Part[] => [
  { kind: "line", points: [top, [top[0], top[1], Z - 7]], ends: [null, `p${i}`] },
  { kind: "cyl", at: [top[0], top[1], Z - 11], radius: 1.4, top: 2.2, h: 4, inset: 0.3, group: `p${i}` },
]);

// Iron spokes gather from the platform down to a ball on the stem.
const spokes: Part[] = [0, 60, 120, 180, 240, 300].map((deg) => {
  const a = (deg * Math.PI) / 180;
  return { kind: "line", points: [[0, 0, 34], [R * 0.85 * Math.cos(a), R * 0.85 * Math.sin(a), Z]] };
});

const figure: Figure = {
  slug: "afrique-asen",
  title: "Asen",
  description: "Un asen, autel portatif fon en fer forgé : tige, plateau rond et pendeloques au bord. La pendeloque sous le pointeur oscille.",
  category: "afrique",
  tags: ["asen", "autel", "fer forgé", "fon", "dahomey", "ouidah", "patrimoine"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 20, h: 2 },
    { kind: "cyl", at: [0, 0, 0], radius: 1.2, h: 34, inset: 0.2 },
    ...spokes.slice(0, 3),
    { kind: "sphere", at: [0, 0, 34], radius: 3 },
    ...spokes.slice(3),
    { kind: "cyl", at: [0, 0, Z], radius: R, h: 1.6, inset: 0.8 },
    { kind: "cyl", at: [-6, -6, Z + 1.6], radius: 2.2, top: 0.6, h: 9, inset: 0.3 },
    { kind: "cyl", at: [4, -8, Z + 1.6], radius: 2.6, h: 4, inset: 0.3 },
    { kind: "cyl", at: [0, 0, Z + 1.6], radius: 0.9, h: 16, inset: 0.1, group: "parasol" },
    { kind: "cyl", at: [0, 0, Z + 13], radius: 12, top: 1, h: 8, rings: [[2, 10.5]], inset: 0.4, group: "parasol", tone: "accent" },
    { kind: "sphere", at: [7, 5, Z + 4], radius: 2.4 },
    ...pendants,
  ],
  groups: { parasol: { move: [0, 0, 5] }, ...Object.fromEntries(hung.map(({ i }) => [`p${i}`, { move: [2.5, -2.5, 1.5] }])) },
  mark: "parasol",
};

export default figure;
