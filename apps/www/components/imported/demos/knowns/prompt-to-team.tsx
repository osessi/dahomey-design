"use client";

/**
 * Prompt to team demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileText, PenLine, Search } from "lucide-react";
import { PromptToTeam } from "@/registry/dahomey/knowns/illustrations/prompt-to-team";

export default function Demo() {
  return (
    <div className="w-[620px] rounded-xl bg-card p-6">
      <PromptToTeam
        prompt="Pourquoi les clients résilient-ils après le deuxième mois ?"
        team={[
          { role: "Chercheuse", tools: ["Recherche web"], icon: <Search /> },
          { role: "Analyste", tools: ["Base SQL"], icon: <FileText /> },
          { role: "Rédacteur", tools: ["Documents"], icon: <PenLine /> },
        ]}
      />
    </div>
  );
}
