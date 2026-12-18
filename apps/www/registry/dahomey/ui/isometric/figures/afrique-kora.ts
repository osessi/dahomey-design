import type { Figure, Part, Vec3 } from "../types";

// The kora stands on its gourd, the skin turned to the player; the neck rises behind the bridge.
// Two rows of strings run from the leather rings on the neck down to the notches of the bridge.
const NECK: [number, number] = [-5, 0];
const strings: Part[] = Array.from({ length: 10 }, (_, k): Part => {
  const side = k % 2 === 0 ? -1 : 1;
  const i = Math.floor(k / 2);
  const top: Vec3 = [NECK[0], side * 1.2, 56 + i * 7];
  return { kind: "line", points: [top, [4.6, side * 1.6, 18 + i * 3.4]], group: "strings" };
});

const rings: Part[] = Array.from({ length: 5 }, (_, i): Part => ({
  kind: "cyl",
  at: [NECK[0], NECK[1], 54.5 + i * 7],
  radius: 2.8,
  h: 2.2,
  inset: 0.3,
  group: "rings",
}));

const tacks: Vec3[] = Array.from({ length: 14 }, (_, k): Vec3 => {
  const a = (k / 14) * Math.PI * 2;
  return [0.3, 15.5 * Math.cos(a), 20 + 15.5 * Math.sin(a)];
});

const figure: Figure = {
  slug: "afrique-kora",
  title: "Kora",
  description: "Une kora, harpe-luth mandingue : calebasse tendue de peau, chevalet et long manche. Les cordes vibrent, les anneaux glissent.",
  category: "afrique",
  tags: ["kora", "harpe", "musique", "griot", "mandingue", "calebasse", "afrique de l'ouest"],
  pro: false,
  parts: [
    { kind: "cyl", at: [-8, 0, -1.5], radius: 22, h: 1.5 },
    { kind: "cyl", axis: "x", at: [-17, 0, 20], radius: 8, top: 15, h: 9, inset: 0.8 },
    { kind: "cyl", axis: "x", at: [-8, 0, 20], radius: 15, top: 18, h: 8, inset: 0.8 },
    { kind: "panel", face: "x", at: 0, rect: [-17, 3, 17, 37], r: 17, plate: true, tone: "accent" },
    { kind: "dots", points: tacks, size: 1, level: "off" },
    { kind: "line", points: [[-6, -13, 34], [-6, -19, 60]], strong: true },
    { kind: "line", points: [[-6, 13, 34], [-6, 19, 60]], strong: true },
    { kind: "cyl", at: [NECK[0], NECK[1], 36], radius: 2, top: 1.5, h: 66, inset: 0.3 },
    ...rings,
    { kind: "box", at: [0, -2, 10], size: [5, 4, 28], r: 1, inset: 0.4 },
    ...strings,
  ],
  groups: { strings: { move: [2.5, 0, 0] }, rings: { move: [0, 0, 5] } },
  mark: "strings",
};

export default figure;
