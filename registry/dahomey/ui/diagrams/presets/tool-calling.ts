"use client";

import { Bot, Braces, CloudSun, Database, MessageSquare, Terminal } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "tool-calling",
  family: "ia",
  title: "Appel d'outils",
  description: "Le modèle choisit un outil, l'application l'exécute et lui rend le résultat structuré.",
  tags: ["tool calling", "function calling", "outils", "json", "llm", "ia"],
  icons: { Bot, Braces, CloudSun, Database, MessageSquare, Terminal },
  data: {
    title: "Appel d'outils",
    summary: "Le message part au modèle, qui renvoie un appel d'outil en JSON ; l'application exécute l'outil choisi parmi trois et renvoie le résultat au modèle, qui répond.",
    grid: { cols: 4, rows: 3, cell: [200, 84] },
    tallCell: [140, 96],
    nodes: [
      { id: "msg", label: "Message", icon: "MessageSquare", at: [0, 1] },
      { id: "model", label: "Modèle", icon: "Bot", tone: "primary", at: [1, 1] },
      { id: "call", w: 142, label: "Appel", icon: "Braces", sub: "{ name, args }", at: [2, 1] },
      { id: "weather", label: "Météo", icon: "CloudSun", kind: "box", w: 120, at: [3, 0] },
      { id: "sql", label: "Requête SQL", icon: "Database", w: 138, at: [3, 1] },
      { id: "shell", label: "Terminal", icon: "Terminal", w: 120, at: [3, 2] },
    ],
    edges: [
      { from: "msg", to: "model", kind: "straight" },
      { from: "model", to: "call", kind: "straight", label: "choisit" },
      { from: "call", to: "weather", kind: "curved", dashed: true, flow: false },
      { from: "call", to: "sql", kind: "straight", tone: "brand-2" },
      { from: "call", to: "shell", kind: "curved", dashed: true, flow: false },
      { from: "sql", to: "model", kind: "curved", fromSide: "bottom", toSide: "bottom", label: "résultat", tone: "brand-2", fromSideTall: "left", toSideTall: "left" },
    ],
    scenario: [
      { nodes: ["msg"], caption: "Le message arrive." },
      { nodes: ["model"], caption: "Le modèle décide qu'il lui faut un outil." },
      { nodes: ["call"], caption: "Il renvoie un appel structuré." },
      { nodes: ["sql"], caption: "L'application exécute la requête SQL." },
      { nodes: ["model"], caption: "Le résultat revient au modèle, qui répond." },
    ],
  },
};

export default preset;
