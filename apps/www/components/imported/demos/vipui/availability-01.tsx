"use client";

/**
 * Disponibilités demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AvailabilityPage } from "@/registry/dahomey/vipui/blocks/availability-01/availability-page";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <AvailabilityPage />
    </div>
  );
}
