"use client";

import { Boxes, CreditCard, Database, Network, ShoppingCart, User } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "monolith-to-microservices",
  family: "architecture",
  title: "Du monolithe aux microservices",
  description: "Le monolithe se découpe derrière une passerelle : chaque service garde sa propre base.",
  tags: ["microservices", "monolithe", "migration", "passerelle", "architecture", "découpage"],
  icons: { Boxes, CreditCard, Database, Network, ShoppingCart, User },
  data: {
    title: "Du monolithe aux microservices",
    summary: "Le trafic du monolithe passe par une passerelle API qui le répartit entre trois services, comptes, commandes et paiements, chacun avec sa base.",
    grid: { cols: 4, rows: 3, cell: [184, 92] },
    tallCell: [136, 96],
    nodes: [
      { id: "mono", label: "Monolithe", icon: "Boxes", sub: "un seul déploiement", w: 172, h: 120, at: [0, 1] },
      { id: "gateway", label: "Passerelle", icon: "Network", tone: "primary", at: [1.2, 1] },
      { id: "users", label: "Comptes", icon: "User", w: 120, at: [2.4, 0] },
      { id: "orders", label: "Commandes", icon: "ShoppingCart", w: 122, at: [2.4, 1] },
      { id: "pay", label: "Paiements", icon: "CreditCard", w: 122, at: [2.4, 2] },
      { id: "db1", label: "Base", icon: "Database", kind: "pill", w: 84, at: [3.4, 0] },
      { id: "db2", label: "Base", icon: "Database", kind: "pill", w: 84, at: [3.4, 1] },
      { id: "db3", label: "Base", icon: "Database", kind: "pill", w: 84, at: [3.4, 2] },
    ],
    edges: [
      { from: "mono", to: "gateway", kind: "straight", dashed: true, label: "découpe" },
      { from: "gateway", to: "users", kind: "curved" },
      { from: "gateway", to: "orders", kind: "straight" },
      { from: "gateway", to: "pay", kind: "curved" },
      { from: "users", to: "db1", kind: "straight", tone: "brand-2" },
      { from: "orders", to: "db2", kind: "straight", tone: "brand-2" },
      { from: "pay", to: "db3", kind: "straight", tone: "brand-2" },
    ],
    groups: [{ id: "services", label: "Services", nodes: ["users", "orders", "pay", "db1", "db2", "db3"] }],
    scenario: [
      { nodes: ["mono"], caption: "Tout vit dans un seul déploiement." },
      { nodes: ["gateway"], caption: "Une passerelle se place devant." },
      { nodes: ["users", "orders", "pay"], caption: "Les domaines deviennent des services." },
      { nodes: ["db1", "db2", "db3"], caption: "Chaque service garde sa base." },
    ],
  },
};

export default preset;
