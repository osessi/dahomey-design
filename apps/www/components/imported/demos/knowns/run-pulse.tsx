"use client";

/**
 * Run pulse demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RunPulse } from "@/registry/dahomey/knowns/illustrations/run-pulse";

export default function Demo() {
  return (
    <div className="grid w-[640px] place-items-center rounded-xl bg-card p-6">
      <RunPulse
        size="lg"
        lead={{ name: "Pilote" }}
        agents={[{ name: "Recherche" }, { name: "Analyse" }, { name: "Rédaction" }, { name: "Revue" }]}
        tools={[
          { name: "Recherche web", agent: "Recherche" },
          { name: "Base SQL", agent: "Analyse" },
          { name: "Fichiers PDF", agent: "Rédaction" },
          { name: "Terminal", agent: "Revue" },
          { name: "API web", agent: "Recherche" },
        ]}
        grow={{ name: "Images" }}
        label="Un pilote répartit le travail entre quatre agents et leurs outils."
      />
    </div>
  );
}
