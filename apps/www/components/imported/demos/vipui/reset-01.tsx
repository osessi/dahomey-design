"use client";

/**
 * Mot de passe oublié demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ResetScreen } from "@/registry/dahomey/vipui/blocks/reset-01/reset-screen";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <ResetScreen />
    </div>
  );
}
