import type { Figure } from "../types";

// A filling station pump on its island: the dispenser, its hose and nozzle, a canopy pillar.
const figure: Figure = {
  slug: "energie-fuel-pump",
  title: "Pompe à carburant",
  description: "Une pompe de station-service sur son îlot, son tuyau et son pistolet : le pistolet se décroche, l'afficheur s'allume.",
  category: "energie",
  tags: ["station-service", "carburant", "essence", "pompe", "gazole", "énergie", "plein"],
  pro: false,
  parts: [
    { kind: "box", at: [-24, -30, -2], size: [52, 60, 2], r: 4 },
    { kind: "box", at: [-14, -22, 0], size: [24, 44, 4], r: 3 },
    { kind: "box", at: [-8, -10, 4], size: [12, 20, 42], r: 2, tone: "accent" },
    { kind: "panel", face: "x", at: 4, rect: [-6, 30, 6, 40], r: 1, plate: true, group: "display" },
    { kind: "line", points: [[4.1, -4, 35], [4.1, 4, 35]], group: "display" },
    { kind: "box", at: [-9, -11, 46], size: [14, 22, 3], r: 1.5 },
    { kind: "line", points: [[4, 6, 26], [10, 14, 10], [8, 18, 4], [4, 14, 2]] },
    { kind: "line", points: [[4, 10, 22], [6, 12, 20]], ends: [null, "nozzle"] },
    { kind: "box", at: [4, 10, 14], size: [3, 4, 8], r: 1, group: "nozzle" },
    { kind: "box", at: [5, 11, 22], size: [2, 2, 3], r: 0.6, inset: 0.2, group: "nozzle" },
  ],
  groups: { nozzle: { move: [6, 4, 4] }, display: { move: [2, 0, 0] } },
  mark: "nozzle",
};

export default figure;
