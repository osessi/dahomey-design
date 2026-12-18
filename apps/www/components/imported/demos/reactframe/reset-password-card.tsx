"use client";

/**
 * Reset Password Card demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ResetPasswordCard } from "@/registry/dahomey/reactframe/reset-password-card/reset-password-card";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 720 }}>
      <ResetPasswordCard />
    </div>
  );
}
