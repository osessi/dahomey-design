"use client";

/**
 * File share demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FileShare } from "@/registry/dahomey/hairline/file-share";
import "./_sounds";

import { stub } from "../stub";

const uploadTo = stub();
const storage = stub();
const api = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<FileShare
  onUpload={(file, { onProgress, signal }) => uploadTo(storage, file, onProgress, signal)}
  onCreateLink={({ files, expiresIn, password }) => api.createShare(files, expiresIn, password)}
/>
    </div>
  );
}
