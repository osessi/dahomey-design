"use client";

/**
 * Attachment chip demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AttachmentChip } from "@/registry/dahomey/hairline/attachment-chip";
import "./_sounds";

import { stub } from "../stub";

const remove = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<AttachmentChip name="q3-sales.pdf" type="application/pdf" size={2_400_000} status="uploading" progress={0.42} onRemove={remove} />
    </div>
  );
}
