"use client";

/**
 * Express Checkout Buttons demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ExpressCheckoutButtons } from "@/registry/dahomey/reactframe/express-checkout-buttons/express-checkout-buttons";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <ExpressCheckoutButtons />
    </div>
  );
}
