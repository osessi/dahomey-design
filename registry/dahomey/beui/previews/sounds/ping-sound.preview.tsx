"use client";

/**
 * Ping Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { pingSound } from "../../lib/sounds/ping";
import { SoundPreviewPad } from "./sound-pad";

export function PingSoundPreview() {
  return <SoundPreviewPad name="Ping" sounds={[pingSound]} />;
}
