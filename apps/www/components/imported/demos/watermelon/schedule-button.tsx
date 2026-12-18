"use client";

/**
 * Schedule Button (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ScheduleButton } from "@/registry/dahomey/watermelon/schedule-button";

function ScheduleButtonDemo() {
  return (
    <div className="flex items-center justify-center">
      <ScheduleButton />
    </div>
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="schedule-button">
      <ScheduleButtonDemo />
    </ScopedLayoutGroup>
  );
}
