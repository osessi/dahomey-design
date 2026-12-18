"use client";

/**
 * Heart Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { heartSound } from "../../lib/sounds/heart";
import { SoundPreviewPad } from "./sound-pad";

export function HeartSoundPreview() {
  return <SoundPreviewPad name="Heart" sounds={[heartSound]} />;
}
