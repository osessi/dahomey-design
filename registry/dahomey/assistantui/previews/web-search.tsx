"use client";

/**
 * Web search, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  WebSearch,
  type WebSearchResult,
} from "../elements/web-search";
import { useStoryPhases } from "./hooks/use-demo";

const QUERY = "conserver un brouillon de saisie";
const RESULTS: readonly WebSearchResult[] = [
  {
    title: "Garder l'état de la saisie d'un fil à l'autre",
    domain: "docs.example.com",
  },
  {
    title: "Enregistrer automatiquement les brouillons d'une messagerie",
    domain: "guide.example.org",
  },
  {
    title: "useSyncExternalStore et état dérivé",
    domain: "blog.example.net",
  },
];

const PHASES = [1800, 500, 500, 500, 3000] as const;

export function WebSearchDemo() {
  const { phase } = useStoryPhases(PHASES);
  const visibleResults = Math.min(phase, RESULTS.length);
  const searching = phase < RESULTS.length + 1;

  return (
    <WebSearch
      query={QUERY}
      results={RESULTS}
      visibleResults={visibleResults}
      searching={searching}
      cycle={0}
    />
  );
}
