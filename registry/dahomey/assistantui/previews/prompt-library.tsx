"use client";

/**
 * Prompt library, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  PromptLibrary,
  type SavedPrompt,
} from "../elements/prompt-library";

const PROMPTS: readonly SavedPrompt[] = [
  {
    id: "1",
    name: "Relire cette demande de fusion",
    body: "Relis {branche} au regard des conventions du dépôt. Juge si elle a lieu d'être avant de vérifier qu'elle est juste.",
    variables: ["branche"],
  },
  {
    id: "2",
    name: "Rédiger une note de version",
    body: "Rédige une note de correctif pour {paquet}, en minuscules, sur une ligne.",
    variables: ["paquet"],
  },
  {
    id: "3",
    name: "Expliquer ce fichier",
    body: "Explique ce que fait ce fichier et quelles règles il protège.",
    variables: [],
  },
];

export function PromptLibraryDemo() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState("1");

  return (
    <PromptLibrary
      prompts={PROMPTS}
      query={query}
      selectedId={selectedId}
      onQueryChange={setQuery}
      onSelect={setSelectedId}
      onInsert={setSelectedId}
    />
  );
}
