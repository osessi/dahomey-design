"use client";

/**
 * Inline Confirm demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { InlineConfirm } from "@/registry/dahomey/uibrik/inline-confirm/inline-confirm";

export default function Preview() {
  return (
    <>
    <InlineConfirm
      label="Delete"
      confirmLabel="Confirm"
      cancelLabel="Cancel"
      color="var(--destructive)"
      timeout={4}
      size="md"
      icon
      cancelSide="start"
      radius={12}
      onConfirm={() => {}}
    />
    </>
  );
}
