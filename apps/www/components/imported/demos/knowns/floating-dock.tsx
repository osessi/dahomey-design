"use client";

/**
 * Floating Dock demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FloatingDock } from "@/registry/dahomey/knowns/floating-dock";
import { AgentLoader } from "@/registry/dahomey/knowns/agent-loader/agent-loader";

export default function Demo() {
  return (
    <div className="relative h-[360px] w-[640px] overflow-hidden rounded-xl bg-background">
      <div className="grid gap-3 p-6">
        <div className="h-5 w-48 rounded bg-muted" />
        <div className="h-3 w-80 rounded bg-muted" />
        <div className="h-3 w-72 rounded bg-muted" />
      </div>
      <FloatingDock corner="bottom-right" position="absolute" label="Exécution en cours">
        <div className="grid w-64 gap-2 p-3">
          <p className="text-sm font-medium">Étude des résiliations</p>
          <AgentLoader phase="tool" label="Interrogation de la base" startedAt={Date.now() - 14_000} />
        </div>
      </FloatingDock>
    </div>
  );
}
