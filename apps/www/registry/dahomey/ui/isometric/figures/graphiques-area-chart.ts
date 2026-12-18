import type { Figure, Part } from "../types";

// Three series running along -y (so a rise reads as a rise), back to front along x.
const series: [number, number[]][] = [
  [0, [16, 22, 20, 28, 26, 34, 38]],
  [14, [10, 14, 18, 14, 22, 20, 27]],
  [28, [4, 8, 6, 11, 9, 13, 16]],
];
const Y = (k: number) => -k * 13;

const figure: Figure = {
  slug: "graphiques-area-chart",
  title: "Graphique en aires",
  description: "Trois séries en aires, l'une devant l'autre, qui montent vers le fond : la série sous le pointeur se lève.",
  category: "graphiques",
  tags: ["aires", "surface", "série", "évolution", "tendance", "graphique"],
  pro: false,
  parts: [
    { kind: "box", at: [-6, -84, -3], size: [48, 92, 3], r: 3 },
    { kind: "box", at: [-6, -84, 0], size: [2, 92, 44], r: 1 },
    ...[11, 22, 33].map((z): Part => ({ kind: "line", points: [[-4, 6, z], [-4, -82, z]] })),
    ...series.flatMap(([x, v], s): Part[] => {
      const g = `a${s}`;
      const tone = s === 1 ? "accent" : "base";
      const segs = v.slice(1).map((h, k): Part => ({ kind: "extrude", axis: "x", from: x, to: x + 6, profile: [[Y(k), 0], [Y(k + 1), 0], [Y(k + 1), h], [Y(k), v[k]]], r: 0.4, group: g, tone }));
      return [...segs.reverse(), { kind: "line", points: v.map((h, k) => [x + 6, Y(k), h]), group: g, strong: true }, { kind: "dots", points: [[x + 6, Y(6), v[6]]], level: s === 1 ? "on" : "m", size: 1.4, group: g }];
    }),
  ],
  groups: { a0: { move: [0, 0, 6] }, a1: { move: [0, 0, 8] }, a2: { move: [0, 0, 6] } },
  mark: "a1",
};

export default figure;
