/**
 * Indicateurs avec courbes, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StatsCards } from "./stats-cards";

export function StatsPage() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-background p-6 md:p-10">
      <div className="w-full max-w-6xl">
        <StatsCards />
      </div>
    </div>
  );
}
