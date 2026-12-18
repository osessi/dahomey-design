"use client";

/**
 * Licence Key (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import LicenceKey from "@/registry/dahomey/watermelon/licence-key";


function DemoBase() {
    return <LicenceKey />
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="licence-key">
      <DemoBase />
    </ScopedLayoutGroup>
  );
}
