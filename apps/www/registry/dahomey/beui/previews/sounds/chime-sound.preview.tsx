"use client";

/**
 * Chime Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { chimeSound } from "../../lib/sounds/chime";
import { SoundPreviewPad } from "./sound-pad";

export function ChimeSoundPreview() {
  return <SoundPreviewPad name="Chime" sounds={[chimeSound]} />;
}
