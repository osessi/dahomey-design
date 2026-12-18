"use client";

/**
 * Buzz Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { buzzSound } from "../../lib/sounds/buzz";
import { SoundPreviewPad } from "./sound-pad";

export function BuzzSoundPreview() {
  return <SoundPreviewPad name="Buzz" sounds={[buzzSound]} />;
}
