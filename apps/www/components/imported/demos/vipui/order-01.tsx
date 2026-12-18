"use client";

/**
 * Détail de commande demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OrderDetail } from "@/registry/dahomey/vipui/blocks/order-01/order-detail";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <OrderDetail />
    </div>
  );
}
