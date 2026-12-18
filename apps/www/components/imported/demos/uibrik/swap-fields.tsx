"use client";

/**
 * Swap Fields demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SwapFieldInput, SwapFields } from "@/registry/dahomey/uibrik/swap-fields/swap-fields";

// The page's usage example.
export default function Preview() {
  return (
    <SwapFields orientation="vertical" arc={88} duration={0.6} radius={12} labels={["From", "To"]} defaultSwapped={false} buttonLabel="Swap">
      {[<SwapFieldInput key="from" defaultValue="Cotonou" />, <SwapFieldInput key="to" defaultValue="Porto-Novo" />]}
    </SwapFields>
  );
}
