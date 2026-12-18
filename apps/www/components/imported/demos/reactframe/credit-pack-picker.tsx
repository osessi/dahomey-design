"use client";

/**
 * Credit Pack Picker demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CreditPackPicker } from "@/registry/dahomey/reactframe/credit-pack-picker/credit-pack-picker";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 792 }}>
      <CreditPackPicker />
    </div>
  );
}
