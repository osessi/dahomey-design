"use client";

/**
 * Lorenz curve demo, from Chartory (https://usechartory.com).
 * Copyright (c) 2026 BEY AGENCY LTD. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { LorenzCurve } from "@/registry/dahomey/chartory/lorenz-curve";

export default function Preview() {
  return <LorenzCurve size="m" />;
}
