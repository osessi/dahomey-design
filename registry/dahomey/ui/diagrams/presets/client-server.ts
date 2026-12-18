"use client";

import { Cpu, Database, Inbox, Monitor, Server, Smartphone, Zap } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "client-server",
  family: "architecture",
  title: "Client, serveur, cache et base",
  description: "Le classique du web : une API devant un cache et une base, une file pour le travail en arrière-plan.",
  tags: ["client", "serveur", "api", "cache", "base de données", "file", "worker", "architecture"],
  icons: { Cpu, Database, Inbox, Monitor, Server, Smartphone, Zap },
  data: {
    title: "Client, serveur, cache et base",
    summary: "Le navigateur et l'application mobile appellent l'API, qui lit d'abord le cache puis la base ; le travail long part dans une file, traité par un worker qui écrit en base.",
    grid: { cols: 3, rows: 3, cell: [196, 88] },
    tallCell: [150, 100],
    nodes: [
      { id: "web", label: "Navigateur", icon: "Monitor", at: [0, 0] },
      { id: "mobile", label: "Mobile", icon: "Smartphone", at: [0, 1] },
      { id: "api", label: "API", icon: "Server", tone: "primary", at: [1, 0.5] },
      { id: "cache", label: "Cache", icon: "Zap", tone: "brand-3", at: [2, 0] },
      { id: "db", label: "Base", icon: "Database", tone: "brand-2", at: [2, 1] },
      { id: "queue", label: "File", icon: "Inbox", at: [1, 2] },
      { id: "worker", label: "Worker", icon: "Cpu", at: [2, 2] },
    ],
    edges: [
      { from: "web", to: "api", kind: "curved" },
      { from: "mobile", to: "api", kind: "curved" },
      { from: "api", to: "cache", kind: "curved", both: true, tone: "brand-3" },
      { from: "api", to: "db", kind: "curved", both: true, tone: "brand-2" },
      { from: "api", to: "queue", fromSide: "bottom", toSide: "top" },
      { from: "queue", to: "worker", kind: "straight" },
      { from: "worker", to: "db", kind: "straight", tone: "brand-2" },
    ],
  },
};

export default preset;
