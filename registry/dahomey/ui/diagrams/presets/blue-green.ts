"use client";

import { FlaskConical, Network, Server, Users } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "blue-green",
  family: "devops",
  title: "Déploiement bleu/vert",
  description: "La nouvelle version tourne à côté de l'ancienne ; le routeur bascule d'un coup, et peut revenir aussi vite.",
  tags: ["blue green", "bleu vert", "déploiement", "bascule", "retour arrière", "devops"],
  icons: { FlaskConical, Network, Server, Users },
  data: {
    title: "Déploiement bleu/vert",
    summary: "Le routeur envoie le trafic vers l'environnement bleu ; la nouvelle version est déployée et testée sur le vert, puis le routeur bascule tout le trafic vers le vert.",
    grid: { cols: 3, rows: 3, cell: [196, 84] },
    tallCell: [150, 100],
    nodes: [
      { id: "users", w: 144, label: "Utilisateurs", icon: "Users", at: [0, 1] },
      { id: "router", label: "Routeur", icon: "Network", tone: "primary", at: [1, 1] },
      { id: "blue", w: 148, label: "Bleu", icon: "Server", sub: "v1.8 · en ligne", tone: "brand-2", at: [2, 0] },
      { id: "green", label: "Vert", icon: "Server", sub: "v1.9 · prête", tone: "brand-3", at: [2, 2] },
      { id: "tests", label: "Tests", icon: "FlaskConical", kind: "pill", w: 96, at: [1, 2.1] },
    ],
    edges: [
      { from: "users", to: "router", kind: "straight", packets: 2 },
      { from: "router", to: "blue", kind: "curved", packets: 2, tone: "brand-2" },
      { from: "router", to: "green", kind: "curved", dashed: true, label: "bascule", tone: "brand-3" },
      { from: "tests", to: "green", kind: "straight", tone: "brand-3" },
    ],
    scenario: [
      { nodes: ["users", "router", "blue"], caption: "Tout le trafic va vers le bleu." },
      { nodes: ["green"], caption: "La nouvelle version est déployée sur le vert." },
      { nodes: ["tests"], caption: "Elle est testée sans toucher au trafic." },
      { nodes: ["router"], caption: "Le routeur bascule vers le vert ; le bleu reste prêt pour un retour." },
    ],
  },
};

export default preset;
