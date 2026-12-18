"use client";

/**
 * Tactile Toggle demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TactileToggle } from "@/registry/dahomey/uibrik/tactile-toggle/tactile-toggle";

export default function Preview() {
  return (
    <>
    <TactileToggle
      accent="var(--brand-3)"
      squish={6}
      disabled={false}
      defaultChecked={false}
      onCheckedChange={(checked) => {}}
    />
    </>
  );
}
