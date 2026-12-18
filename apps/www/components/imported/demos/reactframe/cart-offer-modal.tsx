"use client";

/**
 * Cart Offer Modal demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CartOfferModal } from "@/registry/dahomey/reactframe/cart-offer-modal/cart-offer-modal";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <CartOfferModal />
    </div>
  );
}
