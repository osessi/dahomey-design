"use client";

import { BookOpen, Database, Monitor, PenLine, Radio, Search } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "cqrs",
  family: "architecture",
  title: "CQRS",
  description: "Écritures et lectures séparées : les commandes modifient un modèle, une projection alimente l'autre.",
  tags: ["cqrs", "commandes", "requêtes", "projection", "event sourcing", "architecture"],
  icons: { BookOpen, Database, Monitor, PenLine, Radio, Search },
  data: {
    title: "CQRS",
    summary: "Le client envoie ses commandes au modèle d'écriture ; les événements produits sont projetés dans un modèle de lecture, que ses requêtes interrogent.",
    grid: { cols: 4, rows: 2, cell: [184, 120] },
    tallCell: [170, 96],
    nodes: [
      { id: "client", label: "Client", icon: "Monitor", w: 112, at: [0, 0.5] },
      { id: "cmd", label: "Commandes", icon: "PenLine", tone: "primary", at: [1, 0] },
      { id: "write", label: "Écriture", icon: "Database", at: [2, 0] },
      { id: "events", label: "Événements", icon: "Radio", tone: "brand-2", at: [3, 0.5] },
      { id: "read", label: "Lecture", icon: "BookOpen", at: [2, 1] },
      { id: "query", label: "Requêtes", icon: "Search", tone: "brand-3", at: [1, 1] },
    ],
    edges: [
      { from: "client", to: "cmd", kind: "curved" },
      { from: "cmd", to: "write", kind: "straight" },
      { from: "write", to: "events", kind: "curved", tone: "brand-2" },
      { from: "events", to: "read", kind: "curved", tone: "brand-2" },
      { from: "query", to: "read", kind: "straight", both: true, tone: "brand-3" },
      { from: "client", to: "query", kind: "curved", tone: "brand-3" },
    ],
    scenario: [
      { nodes: ["client"], caption: "Le client agit." },
      { nodes: ["cmd"], caption: "Une commande est validée." },
      { nodes: ["write"], caption: "Le modèle d'écriture change." },
      { nodes: ["events"], caption: "Un événement le raconte." },
      { nodes: ["read"], caption: "La projection met à jour la lecture." },
      { nodes: ["query"], caption: "Les requêtes lisent un modèle taillé pour elles." },
    ],
  },
};

export default preset;
