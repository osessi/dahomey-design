"use client";

/**
 * Continuous Tabs (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ContinuousTabs } from "@/registry/dahomey/watermelon/continuous-tabs"

function ContinuousTabsDemo() {
    return (
        <div className="flex items-center justify-center">
            <ContinuousTabs
                tabs={[
                    { id: "home", label: "Home" },
                    { id: "design", label: "Design" },
                    { id: "code", label: "Code" },
                    { id: "deploy", label: "Deploy" },
                ]}
            />
        </div>
    )
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="continuous-tabs">
      <ContinuousTabsDemo />
    </ScopedLayoutGroup>
  );
}
