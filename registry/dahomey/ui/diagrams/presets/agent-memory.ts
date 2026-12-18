"use client";

import { Archive, Bot, BookOpen, History, MemoryStick, Search } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "agent-memory",
  family: "ia",
  title: "Mémoire d'agent",
  description: "Mémoire de travail, mémoire épisodique et faits durables : ce que l'agent retient, résume et retrouve.",
  tags: ["mémoire", "agent", "contexte", "résumé", "vecteur", "ia"],
  icons: { Archive, Bot, BookOpen, History, MemoryStick, Search },
  data: {
    title: "Mémoire d'agent",
    summary: "L'agent écrit dans sa mémoire de travail ; les échanges sont résumés en épisodes et en faits durables, qu'un rappel retrouve pour le tour suivant.",
    grid: { cols: 4, rows: 3, cell: [168, 92] },
    tallCell: [150, 96],
    nodes: [
      { id: "agent", label: "Agent", kind: "circle", icon: "Bot", w: 72, h: 72, tone: "primary", at: [0, 1] },
      { id: "work", label: "Travail", icon: "MemoryStick", sub: "fenêtre de contexte", w: 172, at: [1.2, 1] },
      { id: "summary", label: "Résumé", icon: "Archive", at: [2.4, 0] },
      { id: "episodes", label: "Épisodes", icon: "History", count: { to: 128, suffix: " épisodes" }, w: 150, at: [3.5, 0] },
      { id: "facts", label: "Faits", icon: "BookOpen", count: { to: 42, suffix: " faits" }, at: [3.5, 2] },
      { id: "recall", label: "Rappel", icon: "Search", tone: "brand-2", at: [2.4, 2] },
    ],
    edges: [
      { from: "agent", to: "work", kind: "straight", both: true },
      { from: "work", to: "summary", kind: "curved", label: "compresse" },
      { from: "summary", to: "episodes", kind: "straight" },
      { from: "summary", to: "facts", kind: "curved", label: "extrait" },
      { from: "episodes", to: "recall", kind: "curved", tone: "brand-2" },
      { from: "facts", to: "recall", kind: "straight", tone: "brand-2" },
      { from: "recall", to: "work", kind: "curved", label: "injecte", tone: "brand-2" },
    ],
  },
};

export default preset;
