"use client";

/**
 * Error state, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import { ErrorState } from "../elements/error-state";

export function ErrorStateDemo() {
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    if (!retrying) return undefined;
    const id = setTimeout(() => setRetrying(false), 1600);
    return () => clearTimeout(id);
  }, [retrying]);

  return (
    <div className="flex min-h-[4.75rem] w-full max-w-sm items-center">
      <ErrorState
        title="Génération interrompue"
        detail="Le modèle a atteint la limite de sortie après 4 096 jetons."
        retrying={retrying}
        onRetry={() => setRetrying(true)}
      />
    </div>
  );
}
