"use client";

/**
 * Copy button demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CopyButton } from "@/registry/dahomey/hairline/copy-button";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<CopyButton text="npm i @hairline/button" />
<CopyButton text="https://hairlineui.com" showLabel />
    </div>
  );
}
