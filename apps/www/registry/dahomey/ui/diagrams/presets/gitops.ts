"use client";

import { Container, FileCode, GitMerge, GitPullRequest, RefreshCw, User } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "gitops",
  family: "devops",
  title: "GitOps",
  description: "Le dépôt décrit l'état voulu ; un contrôleur rapproche le cluster de ce qui est écrit, en boucle.",
  tags: ["gitops", "kubernetes", "réconciliation", "pull request", "cluster", "devops"],
  icons: { Container, FileCode, GitMerge, GitPullRequest, RefreshCw, User },
  data: {
    title: "GitOps",
    summary: "Le développeur ouvre une pull request sur le dépôt de configuration ; une fois fusionnée, le contrôleur compare l'état voulu à celui du cluster et applique l'écart, en boucle.",
    grid: { cols: 4, rows: 2, cell: [184, 112] },
    tallCell: [176, 96],
    nodes: [
      { id: "dev", label: "Développeur", icon: "User", w: 140, at: [0, 0] },
      { id: "pr", label: "Pull request", icon: "GitPullRequest", w: 144, at: [1, 0] },
      { id: "merge", label: "Fusion", icon: "GitMerge", w: 120, at: [2, 0] },
      { id: "repo", label: "Configuration", icon: "FileCode", tone: "brand-2", w: 152, at: [3, 0] },
      { id: "ctrl", label: "Contrôleur", icon: "RefreshCw", tone: "primary", w: 140, at: [3, 1] },
      { id: "cluster", label: "Cluster", icon: "Container", w: 130, count: { to: 42, suffix: " pods" }, at: [2, 1] },
    ],
    edges: [
      { from: "dev", to: "pr", kind: "straight" },
      { from: "pr", to: "merge", kind: "straight" },
      { from: "merge", to: "repo", kind: "straight" },
      { from: "repo", to: "ctrl", kind: "straight", tone: "brand-2" },
      { from: "ctrl", to: "cluster", kind: "straight" },
      { from: "cluster", to: "ctrl", kind: "curved", fromSide: "bottom", toSide: "bottom", dashed: true, label: "écart", tone: "brand-3" },
    ],
  },
};

export default preset;
