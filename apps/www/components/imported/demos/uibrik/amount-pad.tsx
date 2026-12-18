"use client";

/**
 * Amount Pad demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { AmountPad } from "@/registry/dahomey/uibrik/amount-pad/amount-pad";

export default function Preview() {
  return (
    <>
    <AmountPad
      currency="$"
      decimals={2}
      max={100000}
      size={64}
      defaultValue=""
      label="Amount"
    />
    </>
  );
}
