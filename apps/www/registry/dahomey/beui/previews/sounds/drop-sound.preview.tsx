"use client";

/**
 * Drop Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { dropSound } from "../../lib/sounds/drop";
import { SoundPreviewPad } from "./sound-pad";

export function DropSoundPreview() {
  return <SoundPreviewPad name="Drop" sounds={[dropSound]} />;
}
