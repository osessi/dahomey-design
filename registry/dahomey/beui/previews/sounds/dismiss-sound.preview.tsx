"use client";

/**
 * Dismiss Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { dismissSound } from "../../lib/sounds/dismiss";
import { SoundPreviewPad } from "./sound-pad";

export function DismissSoundPreview() {
  return <SoundPreviewPad name="Dismiss" sounds={[dismissSound]} />;
}
