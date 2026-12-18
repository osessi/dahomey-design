"use client";

/**
 * Hold to confirm demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HoldToConfirm } from "@/registry/dahomey/hairline/hold-to-confirm";
import "./_sounds";

import { stub } from "../stub";

const archiveProject = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<HoldToConfirm
  labels={{ idle: "Hold to archive", pending: "Archiving", success: "Archived" }}
  onConfirm={async () => { await archiveProject(); }}
/>
    </div>
  );
}
