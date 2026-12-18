"use client";

/**
 * Tap Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { tapSound } from "../../lib/sounds/tap";
import { SoundPreviewPad } from "./sound-pad";

export function TapSoundPreview() {
  return <SoundPreviewPad name="Tap" sounds={[tapSound]} />;
}
