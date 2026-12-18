"use client";

/**
 * Jump bar demo, from fibo (https://fibo.toribryan.com).
 * Copyright (c) 2026 Tori Bryan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The jump bar as fibo's Storybook shows it (jump-bar.stories.tsx: the default args, in its frame).
import { JumpBar } from "@/registry/dahomey/fibo/ui/jump-bar";

export default function JumpBarDemo() {
  return (
    <div className="relative h-32 w-96 max-w-full overflow-hidden rounded-xl bg-surface-1">
      <JumpBar type="unread-above" count={12} since={new Date(2026, 9, 1, 15, 42)} onJump={() => {}} onMarkRead={() => {}} />
    </div>
  );
}
