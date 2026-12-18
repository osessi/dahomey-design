"use client";

/**
 * Button group demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ButtonGroup } from "@/registry/dahomey/hairline/button-group";
import { Grid, List, Columns } from "lucide-react";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ButtonGroup
  items={[
    { id: "grid", label: "Grid", icon: <Grid size={14} />, active: true },
    { id: "list", label: "List", icon: <List size={14} /> },
    { id: "columns", label: "Columns", icon: <Columns size={14} /> },
  ]}
/>
    </div>
  );
}
