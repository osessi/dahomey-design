"use client";

/**
 * Alert demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Alert } from "@/registry/dahomey/hairline/alert";
import "./_sounds";

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<Alert tone="warning" title="Your card expires on 30 November" action={<button>Update</button>} onDismiss={() => {}}>
  Update it to keep All access.
</Alert>
    </div>
  );
}
