"use client";

/**
 * Cojeev, from Cojeev UI (https://cojeev.com/ui).
 * Copyright (c) 2026 Sanjay Kumar. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import type { Transition } from "motion/react";
import { motionTokens, useChoreography } from "../motion/choreography";
import { getSettingsSnapshot } from "../motion/settings";

/** Data dimensions cannot overshoot below zero as decorative springs can. */
export function useChartMotion() {
  const choreography = useChoreography();
  const geometryTransition: Transition = {
    type: "tween",
    duration: choreography.quiet ? 0 : motionTokens.duration.enter / getSettingsSnapshot().flow.speed,
    ease: motionTokens.ease.enter,
  };
  return { ...choreography, geometryTransition };
}
