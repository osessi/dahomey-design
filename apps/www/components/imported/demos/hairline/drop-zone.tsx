"use client";

/**
 * Drop zone demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DropZone } from "@/registry/dahomey/hairline/drop-zone";
import "./_sounds";

import { stub } from "../stub";

const setFiles = stub();
const uploadFile = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<DropZone
  accept="image/*,.pdf"
  maxSize={10_000_000}
  maxFiles={6}
  onFilesChange={setFiles}
  onUpload={async (file, { progress, signal }) => {
    await uploadFile(file, { onProgress: progress, signal });
  }}
/>
    </div>
  );
}
