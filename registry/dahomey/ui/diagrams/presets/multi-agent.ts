"use client";

import { Bot, ClipboardList, FlaskConical, Hammer, ListChecks } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "multi-agent",
  family: "ia",
  title: "Équipe multi-agent",
  description: "Un planificateur, un exécutant et un relecteur se passent le travail jusqu'à ce qu'il soit validé.",
  tags: ["multi-agent", "planificateur", "relecture", "agents", "ia", "boucle"],
  icons: { Bot, ClipboardList, FlaskConical, Hammer, ListChecks },
  data: {
    title: "Équipe multi-agent",
    summary: "Le planificateur découpe l'objectif en tâches, l'exécutant les réalise, le testeur renvoie ce qui doit être corrigé, puis le relecteur valide auprès du planificateur.",
    grid: { cols: 4, rows: 3, cell: [172, 96] },
    tallCell: [150, 100],
    nodes: [
      { id: "goal", label: "Objectif", kind: "pill", at: [0, 1] },
      { id: "plan", label: "Planificateur", icon: "ClipboardList", tone: "primary", w: 152, at: [1, 1] },
      { id: "tasks", label: "Tâches", icon: "ListChecks", count: { to: 6, suffix: " tâches" }, at: [2, 0] },
      { id: "build", label: "Exécutant", icon: "Hammer", at: [3, 0] },
      { id: "test", label: "Testeur", icon: "FlaskConical", tone: "brand-2", at: [3, 2] },
      { id: "review", label: "Relecteur", icon: "Bot", tone: "brand-3", at: [2, 2] },
    ],
    edges: [
      { from: "goal", to: "plan", kind: "straight" },
      { from: "plan", to: "tasks", kind: "curved" },
      { from: "tasks", to: "build", kind: "straight" },
      { from: "build", to: "test", fromSide: "bottom", toSide: "top", label: "livre" },
      { from: "test", to: "review", kind: "straight" },
      { from: "test", to: "build", kind: "curved", fromSide: "right", toSide: "right", dashed: true, label: "corrige", tone: "brand-3" },
      { from: "review", to: "plan", kind: "curved", label: "validé" },
    ],
    scenario: [
      { nodes: ["goal"], caption: "Un objectif est donné." },
      { nodes: ["plan"], caption: "Le planificateur le découpe." },
      { nodes: ["tasks"], caption: "Six tâches sont prêtes." },
      { nodes: ["build"], caption: "L'exécutant les réalise." },
      { nodes: ["test"], caption: "Le testeur vérifie." },
      { nodes: ["build"], caption: "L'exécutant corrige ce que le testeur renvoie." },
      { nodes: ["test"], caption: "Les tests passent." },
      { nodes: ["review"], caption: "Le relecteur relit." },
      { nodes: ["plan"], caption: "Validé : le planificateur clôt l'objectif." },
    ],
  },
};

export default preset;
