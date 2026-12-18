"use client";

/**
 * Stage bars demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { StageBars } from "@/registry/dahomey/hairline/stage-bars";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<StageBars
  title="App orders"
  stages={[{ id: "opened", label: "Opened the app" }, { id: "basket", label: "Added to basket" }, { id: "paid", label: "Paid" }]}
  periods={[{ id: "week", label: "This week", values: [2480, 1164, 611] }]}
/>
    </div>
  );
}
