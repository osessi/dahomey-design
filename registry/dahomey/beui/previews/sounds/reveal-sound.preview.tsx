"use client";

/**
 * Reveal Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { revealSound } from "../../lib/sounds/reveal";
import { SoundPreviewPad } from "./sound-pad";

export function RevealSoundPreview() {
  return <SoundPreviewPad name="Reveal" sounds={[revealSound]} />;
}
