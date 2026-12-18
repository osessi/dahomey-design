"use client";

/**
 * Disabled Reason demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DisabledReason } from "@/registry/dahomey/uibrik/disabled-reason/disabled-reason";

export default function Preview() {
  return (
    <>
    <DisabledReason
      reason="Add your email first"
      showFor={2.4}
      side="top"
      size="md"
      radius={12}
      disabled
      type="button"
      onClick={() => {}}
      onBlocked={() => {}}
    >
      Continue
    </DisabledReason>
    </>
  );
}
