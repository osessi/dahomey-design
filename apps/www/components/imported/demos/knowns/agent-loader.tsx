"use client";

/**
 * Agent loader demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentLoader } from "@/registry/dahomey/knowns/agent-loader/agent-loader";

const ROWS = [
  { phase: "think", label: "Réflexion" },
  { phase: "search", label: "Recherche dans la documentation" },
  { phase: "read", label: "Lecture de webhooks.ts" },
  { phase: "write", label: "Écriture du correctif" },
  { phase: "tool", label: "Exécution de create_invoice" },
  { phase: "wait", label: "En attente de votre accord" },
  { phase: "done", label: "Notes de version rédigées" },
  { phase: "error", label: "Impossible de créer la facture" },
] as const;

export default function Demo() {
  return (
    <div className="grid w-[460px] gap-6">
      <div className="grid place-items-center">
        <AgentLoader phase="search" label="Recherche dans la documentation" size="xl" startedAt={Date.now() - 12_000} />
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-3">
        {ROWS.map((r) => (
          <AgentLoader key={r.phase} phase={r.phase} label={r.label} />
        ))}
      </div>
    </div>
  );
}
