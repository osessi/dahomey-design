"use client";

/**
 * Sleep Stages demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { SleepStages } from "@/registry/dahomey/uibrik/sleep-stages/sleep-stages";

export default function Preview() {
  return (
    <>
    <SleepStages
      title="Sleep"
      color="var(--brand-2)"
      hour24={false}
      width={460}
    />
    </>
  );
}
