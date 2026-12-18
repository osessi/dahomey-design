"use client";

import { Bot, MessageSquare, ShieldCheck, Sparkles, UserCheck } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "guardrails",
  family: "ia",
  title: "Garde-fous",
  description: "Filtres en entrée et en sortie autour du modèle, avec escalade vers un humain quand un contrôle échoue.",
  tags: ["garde-fous", "guardrails", "modération", "sécurité", "llm", "humain"],
  icons: { Bot, MessageSquare, ShieldCheck, Sparkles, UserCheck },
  data: {
    title: "Garde-fous",
    summary: "Le message passe un filtre d'entrée, le modèle répond, un filtre de sortie vérifie la réponse ; ce qui échoue part vers une relecture humaine.",
    grid: { cols: 5, rows: 2, cell: [206, 100] },
    tallCell: [150, 92],
    nodes: [
      { id: "in", label: "Message", icon: "MessageSquare", w: 128, at: [0, 0] },
      { id: "check-in", label: "Filtre d'entrée", icon: "ShieldCheck", w: 166, tone: "brand-3", at: [1, 0] },
      { id: "model", label: "Modèle", icon: "Bot", tone: "primary", w: 120, at: [2, 0] },
      { id: "check-out", label: "Filtre de sortie", icon: "ShieldCheck", w: 172, tone: "brand-3", at: [3, 0] },
      { id: "out", label: "Réponse", icon: "Sparkles", w: 120, at: [4, 0] },
      { id: "human", label: "Relecture humaine", icon: "UserCheck", w: 180, at: [2, 1.1] },
    ],
    edges: [
      { from: "in", to: "check-in", kind: "straight" },
      { from: "check-in", to: "model", kind: "straight", label: "conforme" },
      { from: "model", to: "check-out", kind: "straight" },
      { from: "check-out", to: "out", kind: "straight", tone: "brand-3" },
      { from: "check-in", to: "human", fromSide: "bottom", toSide: "left", dashed: true, label: "bloqué", tone: "brand-2" },
      { from: "check-out", to: "human", fromSide: "bottom", toSide: "right", dashed: true, tone: "brand-2" },
    ],
  },
};

export default preset;
