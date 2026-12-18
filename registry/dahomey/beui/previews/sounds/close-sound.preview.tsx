"use client";

/**
 * Close Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { closeSound } from "../../lib/sounds/close";
import { SoundPreviewPad } from "./sound-pad";

export function CloseSoundPreview() {
  return <SoundPreviewPad name="Close" sounds={[closeSound]} />;
}
