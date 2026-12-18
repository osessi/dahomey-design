"use client";

/**
 * Switchboard Card demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import SwitchboardCard from "@/registry/dahomey/smoothui/switchboard-card";

export default function SwitchboardCardDemo() {
  return (
    <SwitchboardCard
      columns={14}
      randomLights
      rows={5}
      subtitle="Build activity"
      title="Deployments"
      variant="default"
    />
  );
}
