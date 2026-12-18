"use client";

/**
 * Lock Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { lockSound } from "../../lib/sounds/lock";
import { SoundPreviewPad } from "./sound-pad";

export function LockSoundPreview() {
  return <SoundPreviewPad name="Lock" sounds={[lockSound]} />;
}
