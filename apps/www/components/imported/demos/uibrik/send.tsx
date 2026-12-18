"use client";

/**
 * Send demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SendFile } from "@/registry/dahomey/uibrik/send/send";

export default function Preview() {
  return (
    <>
    <SendFile
      exitStyle="split"
      fileName="Document.file"
      fileSize="478.5kb"
      label="Send"
      sentColor="var(--brand-3)"
      uploadDuration={2.6}
      flightDuration={0.375}
    />
    </>
  );
}
