"use client";

/**
 * Tick Nav demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TickNav } from "@/registry/dahomey/uibrik/tick-nav/tick-nav";

const items = ["Overview", "Components", "Animations", "Backgrounds", "Showcase", "Playground", "Templates"];

export default function Preview() {
  return (
    <>
    <TickNav
      items={items}
      minorTicks={4}
      tickGap={9}
      magnify={1}
      accent=""
      defaultValue={3}
      label="Sections"
    />
    </>
  );
}
