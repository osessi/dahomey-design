"use client";

/**
 * Send Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { sendSound } from "../../lib/sounds/send";
import { SoundPreviewPad } from "./sound-pad";

export function SendSoundPreview() {
  return <SoundPreviewPad name="Send" sounds={[sendSound]} />;
}
