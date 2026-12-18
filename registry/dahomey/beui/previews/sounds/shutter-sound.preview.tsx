"use client";

/**
 * Shutter Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { shutterSound } from "../../lib/sounds/shutter";
import { SoundPreviewPad } from "./sound-pad";

export function ShutterSoundPreview() {
  return <SoundPreviewPad name="Shutter" sounds={[shutterSound]} />;
}
