"use client";

/**
 * Timer Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { timerSound } from "../../lib/sounds/timer";
import { SoundPreviewPad } from "./sound-pad";

export function TimerSoundPreview() {
  return <SoundPreviewPad name="Timer" sounds={[timerSound]} />;
}
