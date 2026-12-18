"use client";

/**
 * Toggle Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { toggleOffSound, toggleOnSound } from "../../lib/sounds/toggle";
import { SoundPreviewPad } from "./sound-pad";

export function ToggleSoundPreview() {
  return <SoundPreviewPad name="Toggle" sounds={[toggleOnSound, toggleOffSound]} />;
}
