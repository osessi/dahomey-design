"use client";

/**
 * Agent fleet demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentFleet } from "@/registry/dahomey/knowns/agent-fleet/agent-fleet";

const now = Date.now();

export default function Demo() {
  return (
    <div className="w-[920px]">
      <AgentFleet
        title="Flotte"
        defaultOpen="f1"
        agents={[
          {
            id: "f1",
            name: "Étude des prix",
            state: "running",
            task: "Comparer les offres de 6 concurrents",
            tools: ["Recherche web", "Documents"],
            spend: 0.42,
            startedAt: now - 184_000,
            children: [
              { id: "f1a", name: "Collecte", state: "waiting", task: "Ouvrir 12 pages", request: { id: "r1", title: "Ouvrir 12 pages externes ?" }, spend: 0.08, startedAt: now - 90_000 },
              { id: "f1b", name: "Synthèse", state: "queued", task: "Tableau comparatif" },
            ],
          },
          { id: "f2", name: "Support niveau 1", state: "done", task: "Trier 48 tickets", tools: ["Messagerie"], spend: 0.19, startedAt: now - 1_260_000, endedAt: now - 300_000 },
          { id: "f3", name: "Mise en production", state: "failed", task: "Déployer la v3.2", tools: ["Terminal"], spend: 0.06, startedAt: now - 640_000, endedAt: now - 610_000, error: "Le test de fumée a échoué sur /paiement." },
        ]}
        onResolve={() => {}}
      />
    </div>
  );
}
