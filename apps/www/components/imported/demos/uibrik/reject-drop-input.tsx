"use client";

/**
 * Reject Drop Input demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RejectDropInput } from "@/registry/dahomey/uibrik/reject-drop-input/reject-drop-input";

export default function Preview() {
  return (
    <>
    <RejectDropInput
      accept="digits"
      maxLength={0}
      color="var(--destructive)"
      gravity={1}
      shake={false}
      size="md"
      radius={12}
      defaultValue=""
      onChange={(value) => {}}
      onReject={(rejected) => {}}
    />
    </>
  );
}
