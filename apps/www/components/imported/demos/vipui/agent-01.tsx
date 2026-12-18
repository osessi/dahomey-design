"use client";

/**
 * Exécution d'un agent demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AgentRun } from "@/registry/dahomey/vipui/blocks/agent-01/agent-run";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <AgentRun />
    </div>
  );
}
