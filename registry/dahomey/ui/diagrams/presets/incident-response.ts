"use client";

import { NotebookPen, RotateCcw, Siren, Stethoscope, User, Wrench } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "incident-response",
  family: "devops",
  title: "Gestion d'incident",
  description: "De l'alerte au post-mortem : triage, correctif ou retour arrière, et les leçons qui reviennent dans les alertes.",
  tags: ["incident", "astreinte", "triage", "post-mortem", "sre", "devops"],
  icons: { NotebookPen, RotateCcw, Siren, Stethoscope, User, Wrench },
  data: {
    title: "Gestion d'incident",
    summary: "L'alerte réveille la personne d'astreinte, qui trie l'incident puis choisit un correctif ou un retour arrière ; le post-mortem améliore ensuite les alertes.",
    grid: { cols: 4, rows: 2, cell: [180, 108] },
    tallCell: [176, 92],
    nodes: [
      { id: "alert", label: "Alerte", icon: "Siren", tone: "brand-2", at: [0, 0.5] },
      { id: "oncall", label: "Astreinte", icon: "User", at: [1, 0.5] },
      { id: "triage", label: "Triage", icon: "Stethoscope", tone: "primary", at: [2, 0.5] },
      { id: "fix", label: "Correctif", icon: "Wrench", at: [3, 0] },
      { id: "rollback", label: "Retour arrière", icon: "RotateCcw", w: 158, at: [3, 1] },
      { id: "post", label: "Post-mortem", icon: "NotebookPen", tone: "brand-3", w: 146, at: [1.5, 1.45] },
    ],
    edges: [
      { from: "alert", to: "oncall", kind: "straight" },
      { from: "oncall", to: "triage", kind: "straight" },
      { from: "triage", to: "fix", kind: "curved" },
      { from: "triage", to: "rollback", kind: "curved" },
      { from: "rollback", to: "post", kind: "curved", fromSide: "bottom", toSide: "right", tone: "brand-3" },
      { from: "post", to: "alert", kind: "curved", fromSide: "left", toSide: "bottom", dashed: true, label: "améliore", tone: "brand-3" },
    ],
  },
};

export default preset;
