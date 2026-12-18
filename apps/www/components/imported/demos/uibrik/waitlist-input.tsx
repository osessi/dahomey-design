"use client";

/**
 * Waitlist Input demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { WaitlistInput } from "@/registry/dahomey/uibrik/waitlist-input/waitlist-input";

export default function Preview() {
  return (
    <>
    <WaitlistInput
      placeholder="you@company.com"
      buttonLabel="Join waitlist"
      successMessage="You're on the list. We'll write to {email}."
      radius={14}
      onSubmit={(email) => {}}
    />
    </>
  );
}
