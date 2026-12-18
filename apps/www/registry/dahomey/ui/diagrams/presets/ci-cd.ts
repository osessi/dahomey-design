"use client";

import { Bell, FlaskConical, GitCommitHorizontal, Package, Rocket, Server } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "ci-cd",
  family: "devops",
  title: "Pipeline CI/CD",
  description: "Du commit à la production : construction, tests, préproduction, puis mise en ligne validée.",
  tags: ["ci", "cd", "pipeline", "tests", "déploiement", "devops"],
  icons: { Bell, FlaskConical, GitCommitHorizontal, Package, Rocket, Server },
  data: {
    title: "Pipeline CI/CD",
    summary: "Chaque commit est construit puis testé ; un échec prévient l'équipe, un succès part en préproduction puis, après validation, en production.",
    grid: { cols: 5, rows: 2, cell: [168, 100] },
    tallCell: [170, 92],
    nodes: [
      { id: "commit", label: "Commit", icon: "GitCommitHorizontal", w: 120, at: [0, 0] },
      { id: "build", label: "Build", icon: "Package", w: 120, at: [1, 0] },
      { id: "tests", label: "Tests", icon: "FlaskConical", w: 124, count: { to: 1284, suffix: " tests" }, at: [2, 0] },
      { id: "staging", label: "Préprod", icon: "Server", w: 120, at: [3, 0] },
      { id: "prod", label: "Production", icon: "Rocket", tone: "brand-3", w: 130, at: [4, 0] },
      { id: "alert", label: "Alerte", icon: "Bell", kind: "pill", tone: "brand-2", w: 96, at: [2, 1.05] },
    ],
    edges: [
      { from: "commit", to: "build", kind: "straight" },
      { from: "build", to: "tests", kind: "straight" },
      { from: "tests", to: "staging", kind: "straight" },
      { from: "staging", to: "prod", kind: "straight", tone: "brand-3" },
      { from: "tests", to: "alert", kind: "straight", dashed: true, label: "échec", tone: "brand-2" },
    ],
    groups: [
      { id: "ci", label: "Intégration continue", nodes: ["build", "tests"] },
      { id: "cd", label: "Déploiement", nodes: ["staging", "prod"] },
    ],
    scenario: [
      { nodes: ["commit"], caption: "Un commit est poussé." },
      { nodes: ["build"], caption: "L'application est construite." },
      { nodes: ["tests"], caption: "La suite de tests passe." },
      { nodes: ["staging"], caption: "Déployée en préproduction." },
      { nodes: ["prod"], caption: "Validée : elle part en production." },
    ],
  },
};

export default preset;
