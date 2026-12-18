"use client";

/**
 * Inline Overflow (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { InlineOverflow } from "@/registry/dahomey/watermelon/inline-overflow";


const visibleActions = [
  { label: "Save" },
  { label: "Copy" },
];

const hiddenActions = [
  { label: "Share" },
  { label: "Delete" },
];

function InlineOverflowDemo() {
  return (
    <div className="flex items-center justify-center">
    <InlineOverflow
      visibleActions={visibleActions}
      hiddenActions={hiddenActions}
    />
    </div>
  );
}

export default InlineOverflowDemo;