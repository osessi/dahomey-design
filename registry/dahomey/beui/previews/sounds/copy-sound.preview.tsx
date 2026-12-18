"use client";

/**
 * Copy Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { copySound } from "../../lib/sounds/copy";
import { SoundPreviewPad } from "./sound-pad";

export function CopySoundPreview() {
  return <SoundPreviewPad name="Copy" sounds={[copySound]} />;
}
