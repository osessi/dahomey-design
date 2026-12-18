import type { Figure, Part } from "../types";

// Two solar panels tilted toward the sun on a frame; the cells drawn as a grid on the top face.
function panel(y0: number, g: string, accent: boolean): Part[] {
  const cells: Part[] = [];
  for (let i = 1; i < 4; i++) cells.push({ kind: "line", points: [[-12 + i * 6, y0 + 0.5, 15.8 + i * 3], [-12 + i * 6, y0 + 23.5, 15.8 + i * 3]], group: g });
  for (let j = 1; j < 4; j++) cells.push({ kind: "line", points: [[-11.5, y0 + j * 6, 15.9], [11.5, y0 + j * 6, 27.4]], group: g });
  return [
    { kind: "extrude", axis: "y", from: y0, to: y0 + 24, profile: [[-12, 14], [12, 26], [12, 27.6], [-12, 15.6]], r: 0.4, group: g, tone: accent ? "accent" : "base" },
    ...cells,
  ];
}

const figure: Figure = {
  slug: "energie-solar-panel",
  title: "Panneaux solaires",
  description: "Deux panneaux photovoltaïques inclinés vers le soleil sur leur châssis : le panneau sous le pointeur s'incline et se lève.",
  category: "energie",
  tags: ["solaire", "photovoltaïque", "panneau", "énergie renouvelable", "électricité", "soleil", "énergie"],
  pro: false,
  parts: [
    { kind: "box", at: [-20, -32, -2], size: [44, 64, 2], r: 3 },
    ...[-26, 2, 26].flatMap((y): Part[] => [
      { kind: "box", at: [-11, y, 0], size: [2, 2, 15], r: 0.5, inset: 0.2 },
      { kind: "box", at: [9, y, 0], size: [2, 2, 26], r: 0.5, inset: 0.2 },
    ]),
    ...panel(-28, "p0", false),
    ...panel(-2, "p1", true),
  ],
  groups: { p1: { move: [0, 0, 5] }, p0: { move: [0, 0, 5] } },
  mark: "p1",
};

export default figure;
