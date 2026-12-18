"use client";

import { Activity, Network, RotateCcw, Server, Users } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "canary",
  family: "devops",
  title: "Déploiement canari",
  description: "Une part du trafic part vers la nouvelle version ; les métriques décident d'élargir ou de revenir en arrière.",
  tags: ["canary", "canari", "déploiement progressif", "métriques", "retour arrière", "devops"],
  icons: { Activity, Network, RotateCcw, Server, Users },
  data: {
    title: "Déploiement canari",
    summary: "Le routeur envoie 95 % du trafic à la version stable et 5 % au canari ; les métriques surveillent le canari et commandent son élargissement, ou le retour arrière.",
    grid: { cols: 4, rows: 3, cell: [180, 84] },
    tallCell: [140, 100],
    nodes: [
      { id: "users", w: 144, label: "Utilisateurs", icon: "Users", at: [0, 1] },
      { id: "router", label: "Routeur", icon: "Network", tone: "primary", at: [1, 1] },
      { id: "stable", label: "Stable", icon: "Server", sub: "v2.3", at: [2.1, 0] },
      { id: "canary", label: "Canari", icon: "Server", tone: "brand-2", count: { from: 5, to: 100, suffix: " % du trafic" }, w: 150, at: [2.1, 2] },
      { id: "metrics", label: "Métriques", icon: "Activity", tone: "brand-3", at: [3.2, 2] },
      { id: "rollback", label: "Retour", icon: "RotateCcw", kind: "pill", w: 96, at: [3.2, 1] },
    ],
    edges: [
      { from: "users", to: "router", kind: "straight", packets: 2 },
      { from: "router", to: "stable", kind: "curved", label: "95 %", packets: 3 },
      { from: "router", to: "canary", kind: "curved", label: "5 %", tone: "brand-2" },
      { from: "canary", to: "metrics", kind: "straight", tone: "brand-3" },
      { from: "metrics", to: "rollback", kind: "straight", dashed: true, flow: false },
      { from: "metrics", to: "router", kind: "curved", fromSide: "bottom", toSide: "bottom", tone: "brand-3" },
    ],
    scenario: [
      { nodes: ["router"], caption: "Le routeur garde la version stable pour presque tout le trafic." },
      { nodes: ["canary"], caption: "5 % des requêtes vont au canari." },
      { nodes: ["metrics"], caption: "Erreurs et latence restent dans les seuils." },
      { nodes: ["router", "canary"], caption: "Le canari monte jusqu'à 100 % du trafic." },
    ],
  },
};

export default preset;
