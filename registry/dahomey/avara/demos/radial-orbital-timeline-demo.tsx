"use client";

/**
 * Radial Orbital Timeline, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import RadialOrbitalTimeline from "../blocks/RadialOrbitalTimeline";

export default function RadialOrbitalTimelineDemo({
  orbitCount = 2,
}: {
  orbitCount?: 1 | 2;
}) {
  return (
    <div className="w-full flex items-center justify-center">
      <RadialOrbitalTimeline orbitCount={orbitCount} />
    </div>
  );
}
