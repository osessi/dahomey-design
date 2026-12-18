"use client";

/**
 * Bubble Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { bubbleSound } from "../../lib/sounds/bubble";
import { SoundPreviewPad } from "./sound-pad";

export function BubbleSoundPreview() {
  return <SoundPreviewPad name="Bubble" sounds={[bubbleSound]} />;
}
