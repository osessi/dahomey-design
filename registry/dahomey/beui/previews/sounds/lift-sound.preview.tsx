"use client";

/**
 * Lift Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { liftSound } from "../../lib/sounds/lift";
import { SoundPreviewPad } from "./sound-pad";

export function LiftSoundPreview() {
  return <SoundPreviewPad name="Lift" sounds={[liftSound]} />;
}
