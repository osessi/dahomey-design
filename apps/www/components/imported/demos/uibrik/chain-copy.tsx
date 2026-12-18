"use client";

/**
 * Chain Copy demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ChainCopy } from "@/registry/dahomey/uibrik/chain-copy/chain-copy";

export default function Preview() {
  return (
    <>
    <ChainCopy
      label="Copy link"
      copiedLabel="Copied"
      text="https://example.com/invite/8f3k2"
      display="label"
      variant="soft"
      size="md"
      successColor="var(--brand-3)"
      resetAfter={1.6}
      radius={12}
      onCopy={(text) => {}}
    />
    </>
  );
}
