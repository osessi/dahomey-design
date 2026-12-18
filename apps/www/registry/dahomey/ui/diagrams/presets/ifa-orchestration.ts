"use client";

import { Code, Merge, MessageSquare, Palette, PenLine, Telescope } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "ifa-orchestration",
  family: "ia",
  title: "Orchestration Ifa",
  description: "Ifa reçoit la demande, la répartit entre ses sous-agents, puis assemble et vérifie leur travail.",
  tags: ["ifa", "orchestration", "sous-agents", "multi-agent", "ia", "dispatch"],
  icons: { Code, Merge, MessageSquare, Palette, PenLine, Telescope },
  data: {
    title: "Orchestration Ifa",
    summary: "Ifa répartit une demande entre quatre sous-agents (recherche, code, design, rédaction), assemble leurs résultats, les vérifie et répond.",
    grid: { cols: 5, rows: 4, cell: [172, 84] },
    tallCell: [168, 92],
    nodes: [
      { id: "ask", label: "Demande", icon: "MessageSquare", at: [0, 1.5], atTall: [0, 0.4] },
      { id: "ifa", label: "Ifa", kind: "circle", w: 80, h: 80, tone: "primary", at: [1.1, 1.5], atTall: [0, 1.9] },
      { id: "research", label: "Recherche", icon: "Telescope", tone: "brand-2", w: 128, at: [2.3, 0], atTall: [1.1, 0.5] },
      { id: "code", label: "Code", icon: "Code", tone: "brand-2", w: 128, at: [2.3, 1], atTall: [1.1, 1.3] },
      { id: "design", label: "Design", icon: "Palette", tone: "brand-2", w: 128, at: [2.3, 2], atTall: [1.1, 2.1] },
      { id: "write", label: "Rédaction", icon: "PenLine", tone: "brand-2", w: 128, at: [2.3, 3], atTall: [1.1, 2.9] },
      { id: "merge", label: "Synthèse", icon: "Merge", at: [3.5, 1.5], atTall: [1.1, 3.85] },
      { id: "reply", label: "Réponse", kind: "pill", at: [4.5, 1.5], atTall: [1.1, 4.85], w: 100 },
    ],
    edges: [
      { from: "ask", to: "ifa", kind: "straight" },
      { from: "ifa", to: "research", kind: "curved", fromSideTall: "right", toSideTall: "left" },
      { from: "ifa", to: "code", kind: "curved", fromSideTall: "right", toSideTall: "left" },
      { from: "ifa", to: "design", kind: "curved", fromSideTall: "right", toSideTall: "left" },
      { from: "ifa", to: "write", kind: "curved", fromSideTall: "right", toSideTall: "left" },
      { from: "research", to: "merge", kind: "curved", fromSideTall: "right", toSideTall: "right" },
      { from: "code", to: "merge", kind: "curved", fromSideTall: "right", toSideTall: "right" },
      { from: "design", to: "merge", kind: "curved", fromSideTall: "right", toSideTall: "right" },
      { from: "write", to: "merge", kind: "curved", fromSideTall: "right", toSideTall: "right" },
      { from: "merge", to: "ifa", kind: "curved", fromSide: "bottom", toSide: "bottom", fromSideTall: "left", toSideTall: "bottom", dashed: true, flow: false },
      { from: "merge", to: "reply", kind: "straight", tone: "brand-3" },
    ],
    groups: [{ id: "agents", label: "Sous-agents", nodes: ["research", "code", "design", "write"] }],
    scenario: [
      { nodes: ["ask"], caption: "Une demande arrive." },
      { nodes: ["ifa"], caption: "Ifa la découpe en tâches." },
      { nodes: ["research", "code", "design", "write"], caption: "Les quatre sous-agents travaillent en parallèle." },
      { nodes: ["merge"], caption: "Leurs résultats sont assemblés." },
      { nodes: ["ifa"], caption: "Ifa vérifie la synthèse." },
      { nodes: ["reply"], caption: "La réponse part." },
    ],
  },
};

export default preset;
