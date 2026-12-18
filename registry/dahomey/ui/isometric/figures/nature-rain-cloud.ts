import type { Figure, Part } from "../types";

// A rain cloud over a puddle; drops fall in short slanted strokes, a small plant drinks below.
const drops: Part[] = [];
[[-12, -10], [-4, -12], [6, -10], [-14, 0], [-6, -2], [4, 0], [12, -2], [-8, 8], [2, 8]].forEach(([x, y], i) => {
  const z = 21 - (i % 3) * 5;
  drops.push({ kind: "line", points: [[x, y, z], [x + 1.5, y + 1.5, z - 8]], strong: true, group: i % 2 ? "rain2" : "rain", tone: "accent" });
});

const figure: Figure = {
  slug: "nature-rain-cloud",
  title: "Nuage de pluie",
  description: "Un nuage de pluie au-dessus d'une flaque et d'une pousse : la pluie tombe, la pousse grandit.",
  category: "nature",
  tags: ["pluie", "nuage", "météo", "saison des pluies", "eau", "nature", "climat"],
  pro: false,
  parts: [
    { kind: "cyl", at: [0, 0, -2], radius: 30, h: 2 },
    { kind: "slab", points: [[-16, -6], [-6, -14], [10, -12], [16, 0], [8, 12], [-10, 10]], z: 0, h: 0.6, r: 5 },
    { kind: "line", points: [[18, 16, 0], [18, 16, 8]], strong: true, group: "sprout" },
    { kind: "slab", points: [[18, 16], [22, 18], [24, 22], [19, 19]], z: 8, h: 0.4, r: 1, group: "sprout", tone: "accent" },
    { kind: "slab", points: [[18, 16], [14, 14], [12, 10], [17, 13]], z: 6, h: 0.4, r: 1, group: "sprout" },
    ...drops,
    { kind: "sphere", at: [-10, -8, 40], radius: 9 },
    { kind: "sphere", at: [4, -10, 44], radius: 11 },
    { kind: "sphere", at: [-4, 4, 38], radius: 9 },
    { kind: "sphere", at: [10, 2, 38], radius: 8 },
  ],
  groups: { rain: { move: [0, 0, -5] }, rain2: { move: [0, 0, -5] }, sprout: { move: [0, 0, 4] } },
  mark: "rain",
};

export default figure;
