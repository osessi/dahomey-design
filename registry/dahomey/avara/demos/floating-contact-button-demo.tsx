"use client";

/**
 * Floating Contact Button, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FloatingContactButtonBlock } from "../blocks/FloatingContactButtonBlock";

export default function FloatingContactButtonDemo({
  variant = "chat",
  position = "bottom-right",
  defaultOpen = true,
  renderKey = 0,
}: {
  variant?: "chat" | "menu";
  position?: "bottom-right" | "bottom-left";
  defaultOpen?: boolean;
  renderKey?: number;
}) {
  return (
    <div className="relative min-h-[660px] w-full overflow-hidden">
      <FloatingContactButtonBlock
        key={`${renderKey}-${variant}-${position}-${defaultOpen}`}
        variant={variant}
        position={position}
        containerMode="absolute"
        defaultOpen={defaultOpen}
      />
    </div>
  );
}
