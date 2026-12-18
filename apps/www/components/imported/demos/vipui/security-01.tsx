"use client";

/**
 * Sécurité du compte demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SecuritySettings } from "@/registry/dahomey/vipui/blocks/security-01/security-settings";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <SecuritySettings />
    </div>
  );
}
