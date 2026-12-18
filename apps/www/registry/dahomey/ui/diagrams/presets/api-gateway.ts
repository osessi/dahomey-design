"use client";

import { Gauge, KeyRound, Network, Package, ShoppingCart, User, Users } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "api-gateway",
  family: "architecture",
  title: "Passerelle d'API",
  description: "Un seul point d'entrée qui authentifie, limite le débit et route vers les services.",
  tags: ["api", "passerelle", "gateway", "authentification", "limitation", "routage", "architecture"],
  icons: { Gauge, KeyRound, Network, Package, ShoppingCart, User, Users },
  data: {
    title: "Passerelle d'API",
    summary: "Les clients appellent la passerelle, qui vérifie leur jeton, applique la limite de débit, puis route chaque appel vers le service des utilisateurs, du catalogue ou des commandes.",
    grid: { cols: 3, rows: 3, cell: [200, 92] },
    tallCell: [150, 96],
    nodes: [
      { id: "clients", label: "Clients", icon: "Users", at: [0, 1] },
      { id: "gw", label: "Passerelle", icon: "Network", tone: "primary", at: [1, 1] },
      { id: "auth", label: "Jetons", icon: "KeyRound", tone: "brand-3", at: [1, 0] },
      { id: "limit", label: "Débit", icon: "Gauge", tone: "brand-2", count: { to: 1000, suffix: " req/min" }, at: [1, 2] },
      { id: "users", w: 144, label: "Utilisateurs", icon: "User", at: [2, 0] },
      { id: "catalog", label: "Catalogue", icon: "Package", at: [2, 1] },
      { id: "orders", label: "Commandes", icon: "ShoppingCart", at: [2, 2] },
    ],
    edges: [
      { from: "clients", to: "gw", kind: "straight", packets: 3 },
      { from: "gw", to: "auth", kind: "straight", both: true, tone: "brand-3" },
      { from: "gw", to: "limit", kind: "straight", both: true, tone: "brand-2" },
      { from: "gw", to: "users", kind: "curved" },
      { from: "gw", to: "catalog", kind: "straight" },
      { from: "gw", to: "orders", kind: "curved" },
    ],
  },
};

export default preset;
