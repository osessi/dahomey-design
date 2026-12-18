"use client";

/**
 * Tarifs en trois formules demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PricingPage } from "@/registry/dahomey/vipui/blocks/pricing-01/pricing-page";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <PricingPage />
    </div>
  );
}
