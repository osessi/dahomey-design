"use client";

import { ClipboardCheck, Cpu, Database, FileCode, FileSearch, Network, Rocket } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "infrastructure-as-code",
  family: "devops",
  title: "Infrastructure as code",
  description: "L'infrastructure décrite en code : plan, revue, application, et chaque ressource suit le fichier.",
  tags: ["infrastructure as code", "terraform", "plan", "revue", "cloud", "devops"],
  icons: { ClipboardCheck, Cpu, Database, FileCode, FileSearch, Network, Rocket },
  data: {
    title: "Infrastructure as code",
    summary: "Le code d'infrastructure produit un plan, relu en équipe, puis appliqué : le réseau, la base et le calcul sont créés ou modifiés pour correspondre au code.",
    grid: { cols: 5, rows: 3, cell: [164, 80] },
    tallCell: [140, 92],
    nodes: [
      { id: "code", label: "Code", icon: "FileCode", w: 120, at: [0, 1] },
      { id: "plan", label: "Plan", icon: "FileSearch", w: 142, count: { to: 12, prefix: "+", suffix: " ressources" }, at: [1, 1] },
      { id: "review", label: "Revue", icon: "ClipboardCheck", w: 120, at: [2, 1] },
      { id: "apply", label: "Applique", icon: "Rocket", tone: "primary", w: 124, at: [3, 1] },
      { id: "net", label: "Réseau", icon: "Network", w: 120, at: [4.1, 0] },
      { id: "db", label: "Base", icon: "Database", w: 120, at: [4.1, 1] },
      { id: "compute", label: "Calcul", icon: "Cpu", w: 120, at: [4.1, 2] },
    ],
    edges: [
      { from: "code", to: "plan", kind: "straight" },
      { from: "plan", to: "review", kind: "straight" },
      { from: "review", to: "apply", kind: "straight" },
      { from: "apply", to: "net", kind: "curved", tone: "brand-2" },
      { from: "apply", to: "db", kind: "straight", tone: "brand-2" },
      { from: "apply", to: "compute", kind: "curved", tone: "brand-2" },
    ],
    groups: [{ id: "cloud", label: "Cloud", nodes: ["net", "db", "compute"] }],
  },
};

export default preset;
