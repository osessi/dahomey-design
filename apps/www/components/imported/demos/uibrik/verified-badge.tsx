"use client";

/**
 * Verified Badge demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { VerifiedBadge } from "@/registry/dahomey/uibrik/verified-badge/verified-badge";

export default function Preview() {
  return (
    <>
    <VerifiedBadge
      size={20}
      lobes={10}
      animate
      variant="blue"
    />
    </>
  );
}
