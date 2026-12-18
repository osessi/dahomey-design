"use client";

import { Bot, Database, User, Wrench } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "agent-loop",
  family: "ia",
  title: "Boucle d'agent",
  description: "L'utilisateur, l'agent, ses outils et sa mémoire : la boucle qui tourne jusqu'à la réponse.",
  tags: ["agent", "ia", "llm", "outils", "mémoire", "boucle"],
  icons: { Bot, Database, User, Wrench },
  data: {
    title: "Boucle d'agent",
    summary: "L'utilisateur envoie une demande à l'agent, qui appelle ses outils et sa mémoire en boucle avant de répondre.",
    steps: [
      "L'utilisateur envoie une demande à l'agent.",
      "L'agent appelle un outil et reçoit son résultat.",
      "L'outil consigne ce qu'il a fait dans la mémoire.",
      "L'agent relit la mémoire pour choisir l'étape suivante, puis répond.",
    ],
    grid: { cols: 4, rows: 3, cell: [168, 96] },
    tallCell: [132, 112],
    nodes: [
      { id: "user", w: 138, label: "Utilisateur", icon: "User", at: [0, 1] },
      { id: "agent", label: "Agent", kind: "circle", icon: "Bot", w: 76, h: 76, tone: "primary", at: [1.4, 1] },
      { id: "tools", label: "Outils", sub: "API, code, web", icon: "Wrench", w: 142, at: [2.8, 0] },
      { id: "memory", label: "Mémoire", sub: "contexte", icon: "Database", w: 128, at: [2.8, 2] },
    ],
    edges: [
      { from: "user", to: "agent", kind: "straight", label: "demande" },
      { from: "agent", to: "tools", kind: "curved", both: true, label: "appelle" },
      { from: "tools", to: "memory", fromSide: "bottom", toSide: "top", label: "consigne" },
      { from: "memory", to: "agent", kind: "curved", label: "relit", tone: "brand-2" },
      { from: "agent", to: "user", kind: "curved", fromSide: "bottom", toSide: "bottom", label: "répond", tone: "brand-3" },
    ],
    scenario: [
      { nodes: ["user"], caption: "L'utilisateur envoie sa demande." },
      { nodes: ["agent"], caption: "L'agent décide de l'étape suivante." },
      { nodes: ["tools"], caption: "Il appelle un outil." },
      { nodes: ["memory"], caption: "Le résultat est consigné en mémoire." },
      { nodes: ["agent"], caption: "L'agent relit la mémoire et boucle si besoin." },
      { nodes: ["user"], caption: "Il répond à l'utilisateur." },
    ],
  },
};

export default preset;
