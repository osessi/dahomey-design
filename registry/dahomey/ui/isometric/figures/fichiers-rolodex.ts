import type { Figure, Part } from "../types";

// Cards fanned around the axle, as angles from upright (degrees).
const angles = [-48, -32, -16, 0, 16, 32, 48];
const C: [number, number] = [0, 18];

/** A thin card standing out from the axle at angle `deg`, as an x–z profile. */
function profile(deg: number, len: number): [number, number][] {
  const a = (deg * Math.PI) / 180;
  const ux = Math.sin(a);
  const uz = Math.cos(a);
  const nx = uz * 0.7;
  const nz = -ux * 0.7;
  const p0: [number, number] = [C[0] + ux * 6, C[1] + uz * 6];
  const p1: [number, number] = [C[0] + ux * len, C[1] + uz * len];
  return [
    [p0[0] - nx, p0[1] - nz],
    [p0[0] + nx, p0[1] + nz],
    [p1[0] + nx, p1[1] + nz],
    [p1[0] - nx, p1[1] - nz],
  ];
}

const figure: Figure = {
  slug: "fichiers-rolodex",
  title: "Fichier rotatif",
  description: "Un fichier rotatif de cartes de visite : la carte sous le pointeur se soulève de l'éventail.",
  category: "fichiers",
  tags: ["contacts", "cartes de visite", "répertoire", "carnet d'adresses", "fichier rotatif", "crm"],
  pro: false,
  parts: [
    { kind: "taper", at: [-26, -4, 0], size: [52, 48, 5], top: [44, 44], r: 3 },
    { kind: "cyl", axis: "y", at: [C[0], -2, C[1]], radius: 12, h: 3 },
    { kind: "cyl", axis: "y", at: [C[0], 1, C[1]], radius: 2, h: 38 },
    ...angles.map((deg, i): Part => ({
      kind: "extrude",
      axis: "y",
      from: 3,
      to: 37,
      profile: profile(deg, 30),
      r: 0.4,
      group: i % 2 === 1 || i === 3 ? `k${i}` : undefined,
      tone: i === 3 ? "accent" : "base",
    })),
    { kind: "cyl", axis: "y", at: [C[0], 39, C[1]], radius: 12, h: 3 },
    { kind: "cyl", axis: "y", at: [C[0], 42, C[1]], radius: 3, h: 3, inset: 0.6 },
  ],
  groups: { k1: { move: [0, 0, 10] }, k3: { move: [0, 0, 12] }, k5: { move: [0, 0, 10] } },
  mark: "k3",
};

export default figure;
