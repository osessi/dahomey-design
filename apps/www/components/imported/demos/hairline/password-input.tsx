"use client";

/**
 * Password input demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PasswordInput } from "@/registry/dahomey/hairline/password-input";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<PasswordInput label="Password" />
<PasswordInput label="New password" strength autoComplete="new-password" />
    </div>
  );
}
