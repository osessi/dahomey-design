"use client";

import { Database, Earth, Server, Users } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "multi-region",
  family: "architecture",
  title: "Multi-région",
  description: "Un équilibreur global envoie chaque visiteur vers la région la plus proche ; les bases se répliquent entre elles.",
  tags: ["multi-région", "réplication", "équilibrage", "haute disponibilité", "géo", "architecture"],
  icons: { Database, Earth, Server, Users },
  data: {
    title: "Multi-région",
    summary: "Les visiteurs passent par un équilibreur global qui les dirige vers la région Europe ou la région Afrique ; chaque région a son application et sa base, répliquées entre elles.",
    grid: { cols: 3, rows: 4, cell: [168, 84] },
    mobile: "scale",
    nodes: [
      { id: "users", label: "Visiteurs", icon: "Users", kind: "pill", w: 120, at: [1, 0] },
      { id: "lb", label: "Équilibreur", icon: "Earth", tone: "primary", w: 140, at: [1, 1] },
      { id: "app-eu", label: "App Europe", icon: "Server", w: 132, at: [0.2, 2.2] },
      { id: "app-af", label: "App Afrique", icon: "Server", w: 138, at: [1.8, 2.2] },
      { id: "db-eu", label: "Base", icon: "Database", w: 112, at: [0.2, 3.3] },
      { id: "db-af", label: "Base", icon: "Database", w: 112, at: [1.8, 3.3] },
    ],
    edges: [
      { from: "users", to: "lb", kind: "straight", packets: 2 },
      { from: "lb", to: "app-eu", fromSide: "bottom", toSide: "top" },
      { from: "lb", to: "app-af", fromSide: "bottom", toSide: "top" },
      { from: "app-eu", to: "db-eu", kind: "straight", both: true },
      { from: "app-af", to: "db-af", kind: "straight", both: true },
      { from: "db-eu", to: "db-af", kind: "straight", both: true, tone: "brand-2", label: "réplication" },
    ],
    groups: [
      { id: "eu", label: "Europe", nodes: ["app-eu", "db-eu"] },
      { id: "af", label: "Afrique", nodes: ["app-af", "db-af"] },
    ],
  },
};

export default preset;
