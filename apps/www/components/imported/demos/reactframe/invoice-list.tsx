"use client";

/**
 * Invoice List Block demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { InvoiceList } from "@/registry/dahomey/reactframe/invoice-list/invoice-list";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <InvoiceList />
    </div>
  );
}
