"use client";

import { Activity, Bell, LayoutDashboard, Radio, ScrollText, Server, Waypoints } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "observability",
  family: "devops",
  title: "Observabilité",
  description: "Métriques, journaux et traces collectés au même endroit, pour les tableaux de bord et les alertes.",
  tags: ["observabilité", "opentelemetry", "métriques", "logs", "traces", "alertes", "devops"],
  icons: { Activity, Bell, LayoutDashboard, Radio, ScrollText, Server, Waypoints },
  data: {
    title: "Observabilité",
    summary: "Les services envoient leurs signaux à un collecteur, qui les range en métriques, journaux et traces ; tableaux de bord et alertes s'en nourrissent.",
    grid: { cols: 4, rows: 3, cell: [180, 84] },
    tallCell: [150, 96],
    nodes: [
      { id: "svc", label: "Services", icon: "Server", h: 110, at: [0, 1] },
      { id: "otel", label: "Collecteur", icon: "Radio", tone: "primary", count: { to: 18400, suffix: " signaux/s" }, w: 154, at: [1.05, 1] },
      { id: "metrics", label: "Métriques", icon: "Activity", w: 128, at: [2.1, 0] },
      { id: "logs", label: "Journaux", icon: "ScrollText", w: 128, at: [2.1, 1] },
      { id: "traces", label: "Traces", icon: "Waypoints", w: 128, at: [2.1, 2] },
      { id: "dash", label: "Tableaux", icon: "LayoutDashboard", tone: "brand-2", w: 128, at: [3.1, 0.5] },
      { id: "alerts", label: "Alertes", icon: "Bell", tone: "brand-3", w: 128, at: [3.1, 1.5] },
    ],
    edges: [
      { from: "svc", to: "otel", kind: "straight", packets: 3 },
      { from: "otel", to: "metrics", kind: "curved" },
      { from: "otel", to: "logs", kind: "straight" },
      { from: "otel", to: "traces", kind: "curved" },
      { from: "metrics", to: "dash", kind: "curved", tone: "brand-2" },
      { from: "traces", to: "dash", kind: "curved", tone: "brand-2" },
      { from: "metrics", to: "alerts", kind: "curved", tone: "brand-3" },
      { from: "logs", to: "alerts", kind: "curved", tone: "brand-3" },
    ],
  },
};

export default preset;
