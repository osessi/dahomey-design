"use client";

/**
 * Search in conversation, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  ConversationSearch,
  type SearchHit,
} from "../elements/conversation-search";

const HITS: readonly SearchHit[] = [
  {
    id: "1",
    before: "La zone de saisie lit le ",
    match: "brouillon",
    after: " dans un emplacement par fil.",
    position: 12,
  },
  {
    id: "2",
    before: "Vider le ",
    match: "brouillon",
    after: " au changement règle le problème.",
    position: 46,
  },
  {
    id: "3",
    before: "Ajouter un test pour la restauration du ",
    match: "brouillon",
    after: ".",
    position: 78,
  },
];

export function ConversationSearchDemo() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [query, setQuery] = useState("brouillon");

  return (
    <ConversationSearch
      query={query}
      hits={query === "" ? [] : HITS}
      activeIndex={activeIndex}
      onQueryChange={setQuery}
      onStep={(delta) =>
        setActiveIndex(
          (current) => (current + delta + HITS.length) % HITS.length,
        )
      }
    />
  );
}
