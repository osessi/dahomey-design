"use client";

/**
 * Recommendation card, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import {
  RecommendationCard,
  type RecommendationState,
} from "../elements/recommendation-card";

export function RecommendationCardDemo() {
  const [state, setState] = useState<RecommendationState>("idle");

  useEffect(() => {
    if (state !== "accepted") return;
    const id = setTimeout(() => setState("idle"), 2600);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <RecommendationCard
      state={state}
      question="Activer l'enregistrement automatique des brouillons ?"
      confidenceLabel="confiance élevée"
      acceptedLabel="Activé pour tous les fils"
      onAccept={() => setState("accepted")}
    >
      Les fils perdent leur brouillon au changement. Brancher{" "}
      <span className="bg-foreground/[0.06] text-foreground/70 rounded-md px-1.5 py-0.5 font-mono text-[11px]">
        runtime.drafts
      </span>{" "}
      corrige cela en{" "}
      <span className="bg-foreground/[0.06] text-foreground/70 rounded-md px-1.5 py-0.5 font-mono text-[11px]">
        3 lignes
      </span>{" "}
      et sans migration.
    </RecommendationCard>
  );
}
