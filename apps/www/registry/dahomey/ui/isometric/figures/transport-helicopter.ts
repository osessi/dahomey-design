import type { Figure } from "../types";

// A helicopter on its pad: rounded cabin, tail boom along -x, skids, and a two-blade rotor.
const figure: Figure = {
  slug: "transport-helicopter",
  title: "Hélicoptère",
  description: "Un hélicoptère posé sur son aire : il décolle, et son rotor monte un peu plus haut que la cabine.",
  category: "transport",
  tags: ["hélicoptère", "rotor", "secours", "héliport", "vol", "aérien"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 46, h: 2, inset: 1.5 },
    { kind: "line", closed: true, points: Array.from({ length: 48 }, (_, k): [number, number, number] => [34 * Math.cos((k / 48) * Math.PI * 2), 34 * Math.sin((k / 48) * Math.PI * 2), 0.1]) },
    { kind: "line", points: [[-10, -9, 2], [-10, -9, 6]], group: "heli" },
    { kind: "line", points: [[12, -9, 2], [12, -9, 6]], group: "heli" },
    { kind: "line", points: [[-18, -9, 2], [22, -9, 2], [25, -9, 4]], strong: true, group: "heli" },
    { kind: "cyl", axis: "x", at: [-58, 0, 22], radius: 2, top: 3.5, h: 44, group: "heli" },
    { kind: "extrude", axis: "y", from: -0.8, to: 0.8, profile: [[-60, 20], [-52, 22], [-56, 36], [-62, 36]], r: 1, group: "heli" },
    { kind: "line", points: [[-58, 1, 31], [-58, 1, 23]], group: "heli" },
    { kind: "box", at: [-20, -11, 6], size: [30, 22, 21], r: 9, group: "heli", tone: "accent" },
    { kind: "panel", face: "y", at: 11, rect: [-14, 11, -4, 21], r: 2, group: "heli" },
    { kind: "sphere", at: [10, 0, 16], radius: 11.5, group: "heli" },
    { kind: "line", points: [[4, 9, 21], [12, 8, 23], [18, 4, 21], [19, 2, 14]], group: "heli" },
    { kind: "box", at: [-10, -5, 27], size: [12, 10, 3], r: 2, group: "heli" },
    { kind: "line", points: [[-10, 9, 2], [-10, 9, 6]], group: "heli" },
    { kind: "line", points: [[12, 9, 2], [12, 9, 6]], group: "heli" },
    { kind: "line", points: [[-18, 9, 2], [22, 9, 2], [25, 9, 4]], strong: true, group: "heli" },
    { kind: "cyl", at: [-4, 0, 30], radius: 1.6, h: 5, group: "rotor" },
    { kind: "slab", points: [[-50, -1.4], [42, 1.6], [42, 3.4], [-50, 0.4]], z: 35, h: 0.8, r: 1, group: "rotor" },
    { kind: "slab", points: [[-3, -46], [-5, 46], [-6.8, 46], [-4.8, -46]], z: 35.8, h: 0.8, r: 1, group: "rotor" },
  ],
  groups: { heli: { move: [0, 0, 14] }, rotor: { move: [0, 0, 18] } },
  mark: "rotor",
  spread: 1,
};

export default figure;
