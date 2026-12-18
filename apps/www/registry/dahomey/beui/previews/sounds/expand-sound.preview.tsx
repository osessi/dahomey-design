"use client";

/**
 * Expand Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { expandSound } from "../../lib/sounds/expand";
import { SoundPreviewPad } from "./sound-pad";

export function ExpandSoundPreview() {
  return <SoundPreviewPad name="Expand" sounds={[expandSound]} />;
}
