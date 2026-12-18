"use client";

/**
 * Tactile Toggles demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TactileToggles } from "@/registry/dahomey/uibrik/tactile-toggles/tactile-toggles";

const items = [
  { id: "push", label: "Push notifications", description: "Mentions and replies", defaultChecked: true },
  { id: "digest", label: "Weekly digest", description: "A summary every Monday" },
  // …2 more
];

export default function Preview() {
  return (
    <>
    <TactileToggles
      title="Notifications"
      accent="var(--brand-3)"
      wash
      squish={6}
      items={items}
      onChange={(id, checked) => {}}
    />
    </>
  );
}
