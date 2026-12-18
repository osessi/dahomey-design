"use client";

/**
 * Thread search, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  ThreadSearch,
  type SearchableThread,
} from "../elements/thread-search";

const THREADS: readonly SearchableThread[] = [
  {
    id: "1",
    title: "Brouillon restauré entre les fils",
    group: "Aujourd'hui",
    preview: "Vider l'emplacement au changement",
    pinned: true,
  },
  {
    id: "2",
    title: "Le convertisseur perd les parties vides",
    group: "Aujourd'hui",
    preview: "Garde ajoutée, tests au vert",
  },
  {
    id: "3",
    title: "Inventaire des composants manquants",
    group: "Hier",
    preview: "63 candidats notés",
  },
  {
    id: "4",
    title: "Piège de l'ordre de la file",
    group: "Plus tôt",
    preview: "L'ajout direct passe devant la file",
  },
];

export function ThreadSearchDemo() {
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState("2");
  const [openId, setOpenId] = useState("2");
  const openThread = THREADS.find((thread) => thread.id === openId);

  return (
    <div className="flex flex-col gap-3">
      <ThreadSearch
        threads={THREADS}
        query={query}
        activeId={activeId}
        onQueryChange={setQuery}
        onActiveChange={setActiveId}
        onSelect={setOpenId}
      />
      <p className="text-foreground/50 text-sm">
        Fil ouvert : {openThread?.title}
      </p>
    </div>
  );
}
