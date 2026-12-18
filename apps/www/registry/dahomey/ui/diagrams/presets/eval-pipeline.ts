"use client";

import { Bot, Database, Gauge, Gavel, LayoutDashboard } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "eval-pipeline",
  family: "ia",
  title: "Pipeline d'évaluation",
  description: "Un jeu de cas passe dans deux versions du modèle ; un juge note les réponses et le tableau compare les scores.",
  tags: ["évaluation", "eval", "llm", "juge", "benchmark", "qualité", "ia"],
  icons: { Bot, Database, Gauge, Gavel, LayoutDashboard },
  data: {
    title: "Pipeline d'évaluation",
    summary: "Le jeu de cas est envoyé à la version actuelle et à la candidate ; un juge et des métriques notent les réponses, le tableau de bord compare les scores avant mise en production.",
    grid: { cols: 5, rows: 2, cell: [164, 92] },
    tallCell: [156, 92],
    nodes: [
      { id: "set", label: "Jeu de cas", icon: "Database", count: { to: 500, suffix: " cas" }, at: [0, 0.5] },
      { id: "a", label: "Version A", icon: "Bot", sub: "en production", at: [1.1, 0] },
      { id: "b", label: "Version B", icon: "Bot", sub: "candidate", tone: "brand-2", at: [1.1, 1] },
      { id: "judge", label: "Juge", icon: "Gavel", tone: "primary", at: [2.2, 0.5] },
      { id: "metrics", label: "Métriques", icon: "Gauge", count: { to: 92.4, decimals: 1, suffix: " %" }, at: [3.3, 0.5] },
      { id: "board", label: "Comparatif", icon: "LayoutDashboard", at: [4.4, 0.5] },
    ],
    edges: [
      { from: "set", to: "a", kind: "curved" },
      { from: "set", to: "b", kind: "curved" },
      { from: "a", to: "judge", kind: "curved" },
      { from: "b", to: "judge", kind: "curved" },
      { from: "judge", to: "metrics", kind: "straight" },
      { from: "metrics", to: "board", kind: "straight", tone: "brand-3" },
    ],
  },
};

export default preset;
