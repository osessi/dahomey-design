"use client";

/**
 * Réglages du profil demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SettingsPage } from "@/registry/dahomey/vipui/blocks/settings-01/settings-page";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <SettingsPage />
    </div>
  );
}
