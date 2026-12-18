"use client";

/**
 * Tool failure, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import { ToolError } from "../elements/tool-error";

export function ToolErrorDemo() {
  const [retrying, setRetrying] = useState(false);
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    if (!retrying) return;
    const id = setTimeout(() => {
      setRetrying(false);
      setAttempt((current) => (current >= 3 ? 1 : current + 1));
    }, 1600);
    return () => clearTimeout(id);
  }, [retrying]);

  return (
    <ToolError
      name="requete"
      target="https://api.example.com/v1/tickets"
      message="ETIMEDOUT après 30 000 ms"
      attempt={attempt}
      maxAttempts={3}
      retrying={retrying}
      onRetry={() => setRetrying(true)}
      onSkip={() => setAttempt(1)}
    />
  );
}
