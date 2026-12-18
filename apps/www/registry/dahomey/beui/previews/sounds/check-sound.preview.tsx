"use client";

/**
 * Check Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { checkSound } from "../../lib/sounds/check";
import { SoundPreviewPad } from "./sound-pad";

export function CheckSoundPreview() {
  return <SoundPreviewPad name="Check" sounds={[checkSound]} />;
}
