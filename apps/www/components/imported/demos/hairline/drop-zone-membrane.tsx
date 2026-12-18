"use client";

/**
 * Drop zone · Membrane demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DropZoneMembrane } from "@/registry/dahomey/hairline/drop-zone-membrane";
import "./_sounds";

import { stub } from "../stub";

const uploadFile = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<DropZoneMembrane
  accept="image/*,.pdf"
  maxSize={10_000_000}
  hint="images or PDFs, up to 10 MB"
  onUpload={async (file, { progress, signal }) => {
    await uploadFile(file, { onProgress: progress, signal });
  }}
/>
    </div>
  );
}
