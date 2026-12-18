"use client";

/**
 * Draft restore, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import { DraftRestore } from "../elements/draft-restore";

export function DraftRestoreDemo() {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!dismissed) return;
    const id = setTimeout(() => setDismissed(false), 1800);
    return () => clearTimeout(id);
  }, [dismissed]);

  if (dismissed) return <div className="h-[3.25rem] w-full max-w-sm" />;

  return (
    <DraftRestore
      draft="Ajouter un test de non-régression pour la restauration du brouillon entre les fils"
      savedAt="il y a 2 minutes"
      onRestore={() => setDismissed(true)}
      onDiscard={() => setDismissed(true)}
    />
  );
}
