"use client";

/**
 * Error Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { errorSound } from "../../lib/sounds/error";
import { SoundPreviewPad } from "./sound-pad";

export function ErrorSoundPreview() {
  return <SoundPreviewPad name="Error" sounds={[errorSound]} />;
}
