"use client";

/**
 * Switch Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { switchSound } from "../../lib/sounds/switch";
import { SoundPreviewPad } from "./sound-pad";

export function SwitchSoundPreview() {
  return <SoundPreviewPad name="Switch" sounds={[switchSound]} />;
}
