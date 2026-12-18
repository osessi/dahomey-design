"use client";

import { Cpu, Server, Shield, Users, Zap } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "edge-cdn",
  family: "architecture",
  title: "Edge et CDN",
  description: "Le nœud le plus proche répond depuis son cache ; seuls les manques remontent vers l'origine.",
  tags: ["cdn", "edge", "cache", "origine", "latence", "architecture"],
  icons: { Cpu, Server, Shield, Users, Zap },
  data: {
    title: "Edge et CDN",
    summary: "Le visiteur atteint le nœud edge le plus proche, qui répond depuis son cache ; en cas d'absence, la requête passe par le bouclier jusqu'à l'origine, et une fonction edge peut adapter la réponse.",
    grid: { cols: 4, rows: 2, cell: [184, 100] },
    tallCell: [170, 100],
    nodes: [
      { id: "users", label: "Visiteurs", icon: "Users", at: [0, 1] },
      { id: "edge", label: "Nœud edge", icon: "Zap", tone: "primary", count: { to: 94, suffix: " % en cache" }, w: 150, at: [1.2, 1] },
      { id: "fn", label: "Fonction edge", icon: "Cpu", tone: "brand-2", w: 152, at: [1.2, 0] },
      { id: "shield", label: "Bouclier", icon: "Shield", at: [2.4, 1] },
      { id: "origin", label: "Origine", icon: "Server", at: [3.5, 1] },
    ],
    edges: [
      { from: "users", to: "edge", kind: "straight", packets: 2 },
      { from: "edge", to: "fn", kind: "straight", both: true, tone: "brand-2" },
      { from: "edge", to: "shield", kind: "straight", label: "manque", dashed: true },
      { from: "shield", to: "origin", kind: "straight", dashed: true },
      { from: "edge", to: "users", kind: "curved", fromSide: "bottom", toSide: "bottom", label: "en cache", tone: "brand-3" },
    ],
  },
};

export default preset;
