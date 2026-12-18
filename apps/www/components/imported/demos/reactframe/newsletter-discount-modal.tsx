"use client";

/**
 * Newsletter Discount Modal demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { NewsletterDiscountModal } from "@/registry/dahomey/reactframe/newsletter-discount-modal/newsletter-discount-modal";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 864 }}>
      <NewsletterDiscountModal />
    </div>
  );
}
