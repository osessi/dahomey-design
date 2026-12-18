"use client";

import { ChartColumn, CreditCard, Mail, Package, Radio, ShoppingCart } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "event-driven",
  family: "architecture",
  title: "Architecture événementielle",
  description: "Les services publient leurs événements sur un bus ; les abonnés réagissent chacun de leur côté.",
  tags: ["événements", "bus", "pub/sub", "kafka", "asynchrone", "architecture"],
  icons: { ChartColumn, CreditCard, Mail, Package, Radio, ShoppingCart },
  data: {
    title: "Architecture événementielle",
    summary: "Les commandes et les paiements publient des événements sur un bus ; les e-mails, le stock et l'analytique s'y abonnent et réagissent sans se connaître.",
    grid: { cols: 3, rows: 3, cell: [210, 84] },
    tallCell: [150, 100],
    nodes: [
      { id: "orders", label: "Commandes", icon: "ShoppingCart", at: [0, 0.5] },
      { id: "pay", label: "Paiements", icon: "CreditCard", at: [0, 1.5] },
      { id: "bus", label: "Bus", icon: "Radio", tone: "primary", count: { to: 1240, suffix: " évts/s" }, w: 140, at: [1, 1] },
      { id: "mail", label: "E-mails", icon: "Mail", tone: "brand-2", at: [2, 0] },
      { id: "stock", label: "Stock", icon: "Package", tone: "brand-2", at: [2, 1] },
      { id: "stats", label: "Analytique", icon: "ChartColumn", tone: "brand-2", at: [2, 2] },
    ],
    edges: [
      { from: "orders", to: "bus", kind: "curved", label: "publie" },
      { from: "pay", to: "bus", kind: "curved" },
      { from: "bus", to: "mail", kind: "curved", packets: 2 },
      { from: "bus", to: "stock", kind: "straight", packets: 2 },
      { from: "bus", to: "stats", kind: "curved", packets: 2 },
    ],
    scenario: [
      { nodes: ["orders", "pay"], caption: "Une commande est payée : deux événements partent." },
      { nodes: ["bus"], caption: "Le bus les reçoit et les conserve." },
      { nodes: ["mail", "stock", "stats"], caption: "Chaque abonné réagit de son côté." },
    ],
  },
};

export default preset;
