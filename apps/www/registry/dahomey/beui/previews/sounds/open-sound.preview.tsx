"use client";

/**
 * Open Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { openSound } from "../../lib/sounds/open";
import { SoundPreviewPad } from "./sound-pad";

export function OpenSoundPreview() {
  return <SoundPreviewPad name="Open" sounds={[openSound]} />;
}
