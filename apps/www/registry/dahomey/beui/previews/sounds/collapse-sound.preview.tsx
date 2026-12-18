"use client";

/**
 * Collapse Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { collapseSound } from "../../lib/sounds/collapse";
import { SoundPreviewPad } from "./sound-pad";

export function CollapseSoundPreview() {
  return <SoundPreviewPad name="Collapse" sounds={[collapseSound]} />;
}
