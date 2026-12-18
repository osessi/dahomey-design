"use client";

/**
 * Liste de démarrage demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GettingStarted } from "@/registry/dahomey/vipui/blocks/checklist-01/getting-started";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <GettingStarted />
    </div>
  );
}
