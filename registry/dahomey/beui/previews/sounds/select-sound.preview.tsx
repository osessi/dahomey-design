"use client";

/**
 * Select Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { selectSound } from "../../lib/sounds/select";
import { SoundPreviewPad } from "./sound-pad";

export function SelectSoundPreview() {
  return <SoundPreviewPad name="Select" sounds={[selectSound]} />;
}
