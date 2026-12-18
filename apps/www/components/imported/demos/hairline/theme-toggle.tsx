"use client";

/**
 * Theme toggle demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ThemeToggle } from "@/registry/dahomey/hairline/theme-toggle";
import "./_sounds";

export default function Demo() {
// Manages itself: remembers the choice, follows the system, sets the dark class on <html>.
  return (
    <div className="flex w-full flex-col items-center gap-4">
<ThemeToggle />
<ThemeToggle variant="segmented" />
    </div>
  );
}
