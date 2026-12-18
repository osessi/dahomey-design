"use client";

/**
 * Fold Tabs demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FoldTabs } from "@/registry/dahomey/uibrik/fold-tabs/fold-tabs";

const items = [
  {
    value: "overview",
    label: "Overview",
    content: "A lightweight shell in recycled nylon that packs into its own pocket. Wind and light rain stay out; heat doesn't stay in.",
  },
  {
    value: "specs",
    label: "Specs",
    content: (
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1">
        <dt>Weight</dt>
        <dd className="text-foreground">212 g</dd>
        <dt>Shell</dt>
        <dd className="text-foreground">Recycled nylon, 20D</dd>
        <dt>Packed</dt>
        <dd className="text-foreground">14 × 9 cm</dd>
      </dl>
    ),
  },
  // …2 more
];

export default function Preview() {
  return (
    <>
    <FoldTabs
      items={items}
      mode="auto"
      breakpoint={480}
      duration={0.45}
      radius={18}
    />
    </>
  );
}
