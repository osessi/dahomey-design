"use client";

/**
 * Dock Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { dockSound } from "../../lib/sounds/dock";
import { SoundPreviewPad } from "./sound-pad";

export function DockSoundPreview() {
  return <SoundPreviewPad name="Dock" sounds={[dockSound]} />;
}
