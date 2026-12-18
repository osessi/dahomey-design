"use client";

/**
 * Inline Table Control (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import  {InlineTableControl}  from "@/registry/dahomey/watermelon/inline-table-control";

const data = [
  { id: '1', expense: 'Rent', method: 'Bank Transfer', amount: '1200' },
  { id: '2', expense: 'Insurance', method: 'Credit Card', amount: '149' },
  { id: '3', expense: 'Groceries', method: 'Wallet', amount: '205' },
  { id: '4', expense: 'Utilities', method: 'Credit Card', amount: '180' },
  { id: '5', expense: 'Bill', method: 'Cash', amount: '79' },
];

function InlineTableControlDemo() {

  return (
      <InlineTableControl data={data}  />
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="inline-table-control">
      <InlineTableControlDemo />
    </ScopedLayoutGroup>
  );
}
