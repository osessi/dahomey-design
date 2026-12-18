"use client";

/**
 * Unlock Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { unlockSound } from "../../lib/sounds/unlock";
import { SoundPreviewPad } from "./sound-pad";

export function UnlockSoundPreview() {
  return <SoundPreviewPad name="Unlock" sounds={[unlockSound]} />;
}
