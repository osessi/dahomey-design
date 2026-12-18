"use client";

/**
 * Gauge Dial demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { GaugeDial } from "@/registry/dahomey/uibrik/gauge-dial/gauge-dial";

export default function Preview() {
  return (
    <>
    <GaugeDial
      title="CPU load"
      value={68}
      unit="% used"
      target={80}
      showZone
      interactive
      accent=""
      min={0}
      max={100}
      step={1}
      format={{}}
      onChange={(value) => {}}
    />
    </>
  );
}
