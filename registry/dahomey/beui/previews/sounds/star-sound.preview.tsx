"use client";

/**
 * Star Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { starSound } from "../../lib/sounds/star";
import { SoundPreviewPad } from "./sound-pad";

export function StarSoundPreview() {
  return <SoundPreviewPad name="Star" sounds={[starSound]} />;
}
