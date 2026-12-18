import type { Figure } from "../types";

const figure: Figure = {
  slug: "parcel",
  title: "Colis ouvert",
  description: "Un colis aux rabats ouverts : son contenu sort du carton au passage du pointeur.",
  category: "logistique",
  tags: ["colis", "carton", "livraison", "expédition", "déballage", "commande", "e-commerce"],
  pro: false,
  parts: [
    { kind: "extrude", axis: "x", from: 0, to: 44, profile: [[0, 28], [1.4, 28], [-9, 39], [-10.4, 39]], r: 0.5 },
    { kind: "extrude", axis: "y", from: 0, to: 34, profile: [[0, 28], [1.4, 28], [-9, 39], [-10.4, 39]], r: 0.5 },
    { kind: "box", at: [0, 0, 0], size: [44, 34, 28], r: 1 },
    { kind: "panel", face: "z", at: 28, rect: [1.5, 1.5, 42.5, 32.5], r: 0.8, plate: true },
    { kind: "box", at: [9, 8, 28], size: [24, 18, 5], r: 1.5, group: "item", tone: "accent" },
    { kind: "panel", face: "y", at: 34, rect: [6, 8, 18, 18], r: 1, plate: true },
    { kind: "line", points: [[8, 34, 15], [16, 34, 15]] },
    { kind: "line", points: [[8, 34, 12], [13, 34, 12]] },
    { kind: "extrude", axis: "y", from: 0, to: 34, profile: [[44, 28], [42.6, 28], [53, 39], [54.4, 39]], r: 0.5 },
    { kind: "extrude", axis: "x", from: 0, to: 44, profile: [[34, 28], [32.6, 28], [43, 39], [44.4, 39]], r: 0.5 },
  ],
  groups: { item: { move: [0, 0, 18] } },
};

export default figure;
