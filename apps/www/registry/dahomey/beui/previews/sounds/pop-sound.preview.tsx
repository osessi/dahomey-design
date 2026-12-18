"use client";

/**
 * Pop Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { popSound } from "../../lib/sounds/pop";
import { SoundPreviewPad } from "./sound-pad";

export function PopSoundPreview() {
  return <SoundPreviewPad name="Pop" sounds={[popSound]} />;
}
