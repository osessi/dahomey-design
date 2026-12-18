"use client";

/**
 * Droplet Tabs demo, from Glint UI (https://glintui.vercel.app).
 * Copyright (c) 2026 gabbygab18 (Glint UI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { DropletTabs } from "@/registry/dahomey/glint/droplet-tabs";

export default function Demo(p: Record<string, unknown>) {
  const [plan, setPlan] = useState("Monthly");
  return (
    <div className="grid justify-items-center gap-8">
      <DropletTabs key={String(p.options)} {...p} />
      <div className="grid justify-items-center gap-2">
        <DropletTabs label="Billing" options={["Monthly", "Yearly"]} value={plan} onValueChange={setPlan} color="var(--brand-2)" />
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {plan === "Yearly" ? "2 months free" : "Cancel anytime"}
        </p>
      </div>
    </div>
  );
}
