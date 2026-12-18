"use client";

/**
 * Swipe Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { swipeSound } from "../../lib/sounds/swipe";
import { SoundPreviewPad } from "./sound-pad";

export function SwipeSoundPreview() {
  return <SoundPreviewPad name="Swipe" sounds={[swipeSound]} />;
}
