"use client";

import { Clock, Database, Globe, HardDrive, Network, Zap } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "serverless",
  family: "architecture",
  title: "Serverless",
  description: "Des fonctions lancées à la demande, par une requête HTTP ou un planificateur, qui montent en charge seules.",
  tags: ["serverless", "fonctions", "lambda", "cron", "à la demande", "architecture"],
  icons: { Clock, Database, Globe, HardDrive, Network, Zap },
  data: {
    title: "Serverless",
    summary: "Une requête HTTP passe par la passerelle et réveille une fonction qui lit la base ; un planificateur lance une autre fonction qui écrit dans le stockage.",
    grid: { cols: 4, rows: 2, cell: [180, 108] },
    tallCell: [170, 92],
    nodes: [
      { id: "http", label: "Requête", icon: "Globe", at: [0, 0] },
      { id: "gw", label: "Passerelle", icon: "Network", at: [1, 0] },
      { id: "fn", w: 148, label: "Fonction", icon: "Zap", tone: "primary", count: { to: 1000, suffix: " instances" }, at: [2, 0] },
      { id: "db", label: "Base", icon: "Database", at: [3, 0] },
      { id: "cron", label: "Planificateur", icon: "Clock", w: 152, at: [1, 1] },
      { id: "job", label: "Tâche", icon: "Zap", tone: "brand-2", at: [2, 1] },
      { id: "store", label: "Stockage", icon: "HardDrive", at: [3, 1] },
    ],
    edges: [
      { from: "http", to: "gw", kind: "straight" },
      { from: "gw", to: "fn", kind: "straight" },
      { from: "fn", to: "db", kind: "straight", both: true },
      { from: "cron", to: "job", kind: "straight", tone: "brand-2" },
      { from: "job", to: "store", kind: "straight", tone: "brand-2" },
      { from: "job", to: "db", kind: "curved", dashed: true, flow: false },
    ],
  },
};

export default preset;
