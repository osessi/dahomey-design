"use client";

/**
 * Disconnect Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { disconnectSound } from "../../lib/sounds/disconnect";
import { SoundPreviewPad } from "./sound-pad";

export function DisconnectSoundPreview() {
  return <SoundPreviewPad name="Disconnect" sounds={[disconnectSound]} />;
}
