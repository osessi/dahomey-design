"use client";

import { Bot, Database, FileText, Layers, MessageSquare, Scissors, Search, Sparkles } from "lucide-react";
import type { DiagramPreset } from "../geometry";

const preset: DiagramPreset = {
  slug: "rag-pipeline",
  family: "ia",
  title: "Pipeline RAG",
  description: "Ingestion des documents dans un index vectoriel, puis recherche des passages qui nourrissent le modèle.",
  tags: ["rag", "embeddings", "vecteur", "recherche", "llm", "ia"],
  icons: { Bot, Database, FileText, Layers, MessageSquare, Scissors, Search, Sparkles },
  data: {
    title: "Pipeline RAG",
    summary: "Les documents sont découpés, vectorisés et indexés ; chaque question cherche les passages proches, que le modèle utilise pour répondre.",
    grid: { cols: 4, rows: 2, cell: [168, 104] },
    tallCell: [150, 92],
    nodes: [
      { id: "docs", label: "Documents", icon: "FileText", at: [0, 0] },
      { id: "chunk", label: "Découpage", icon: "Scissors", at: [1, 0] },
      { id: "embed", label: "Embeddings", icon: "Layers", at: [2, 0] },
      { id: "index", label: "Index vectoriel", icon: "Database", tone: "brand-2", w: 166, at: [3, 0] },
      { id: "question", label: "Question", icon: "MessageSquare", at: [0, 1.3] },
      { id: "search", label: "Recherche", icon: "Search", at: [1, 1.3] },
      { id: "model", label: "Modèle", icon: "Bot", tone: "primary", at: [2, 1.3] },
      { id: "answer", label: "Réponse", icon: "Sparkles", at: [3, 1.3] },
    ],
    edges: [
      { from: "docs", to: "chunk" },
      { from: "chunk", to: "embed" },
      { from: "embed", to: "index" },
      { from: "question", to: "search" },
      { from: "index", to: "search", kind: "curved", fromSide: "bottom", toSide: "top", tone: "brand-2" },
      { from: "search", to: "model" },
      { from: "model", to: "answer" },
    ],
    groups: [
      { id: "ingest", label: "Ingestion", nodes: ["docs", "chunk", "embed", "index"] },
      { id: "query", label: "Requête", nodes: ["question", "search", "model", "answer"] },
    ],
    scenario: [
      { nodes: ["docs"], caption: "Les documents arrivent." },
      { nodes: ["chunk"], caption: "Ils sont découpés en passages." },
      { nodes: ["embed"], caption: "Chaque passage devient un vecteur." },
      { nodes: ["index"], caption: "Les vecteurs sont indexés." },
      { nodes: ["question"], caption: "Une question arrive." },
      { nodes: ["search"], caption: "La recherche lit les passages les plus proches." },
      { nodes: ["model"], caption: "Le modèle reçoit la question et ce contexte." },
      { nodes: ["answer"], caption: "Il rédige la réponse, sources à l'appui." },
    ],
  },
};

export default preset;
