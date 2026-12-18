"use client";

/**
 * Refresh Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { refreshSound } from "../../lib/sounds/refresh";
import { SoundPreviewPad } from "./sound-pad";

export function RefreshSoundPreview() {
  return <SoundPreviewPad name="Refresh" sounds={[refreshSound]} />;
}
