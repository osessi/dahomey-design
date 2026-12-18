"use client";

/**
 * Clés d'API demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ApiKeysSettings } from "@/registry/dahomey/vipui/blocks/api-keys-01/api-keys-settings";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <ApiKeysSettings />
    </div>
  );
}
