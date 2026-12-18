"use client";

/**
 * Welcome Offer Modal demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WelcomeOfferModal } from "@/registry/dahomey/reactframe/welcome-offer-modal/welcome-offer-modal";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <WelcomeOfferModal />
    </div>
  );
}
