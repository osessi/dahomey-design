"use client";

/**
 * Whisper Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { whisperSound } from "../../lib/sounds/whisper";
import { SoundPreviewPad } from "./sound-pad";

export function WhisperSoundPreview() {
  return <SoundPreviewPad name="Whisper" sounds={[whisperSound]} />;
}
