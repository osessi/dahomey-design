"use client";

import { Code, Flag, Globe, TestTube, Users } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "feature-flags",
  family: "devops",
  title: "Drapeaux de fonctionnalité",
  description: "Le code part en production éteint ; le drapeau l'allume pour l'équipe, puis la bêta, puis tout le monde.",
  tags: ["feature flags", "drapeaux", "déploiement progressif", "bêta", "segments", "devops"],
  icons: { Code, Flag, Globe, TestTube, Users },
  data: {
    title: "Drapeaux de fonctionnalité",
    summary: "La fonctionnalité est livrée éteinte ; le service de drapeaux l'active d'abord pour l'équipe interne, puis pour les testeurs de la bêta, puis pour tous.",
    grid: { cols: 3, rows: 3, cell: [196, 84] },
    tallCell: [150, 100],
    nodes: [
      { id: "code", label: "Code livré", icon: "Code", sub: "éteint", at: [0, 1] },
      { id: "flags", label: "Drapeaux", icon: "Flag", tone: "primary", at: [1, 1] },
      { id: "team", label: "Équipe", icon: "Users", count: { to: 100, suffix: " %" }, at: [2, 0] },
      { id: "beta", label: "Bêta", icon: "TestTube", tone: "brand-2", count: { to: 20, suffix: " %" }, at: [2, 1] },
      { id: "all", label: "Tout le monde", icon: "Globe", tone: "brand-3", count: { to: 5, suffix: " %" }, w: 152, at: [2, 2] },
    ],
    edges: [
      { from: "code", to: "flags", kind: "straight" },
      { from: "flags", to: "team", kind: "curved" },
      { from: "flags", to: "beta", kind: "straight", tone: "brand-2" },
      { from: "flags", to: "all", kind: "curved", tone: "brand-3" },
    ],
    scenario: [
      { nodes: ["code"], caption: "La fonctionnalité part en production, éteinte." },
      { nodes: ["flags"], caption: "Le drapeau décide qui la voit." },
      { nodes: ["team"], caption: "L'équipe l'utilise d'abord." },
      { nodes: ["beta"], caption: "Puis une part de la bêta." },
      { nodes: ["all"], caption: "Puis, peu à peu, tout le monde." },
    ],
  },
};

export default preset;
