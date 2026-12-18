"use client";

/**
 * Receive Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { receiveSound } from "../../lib/sounds/receive";
import { SoundPreviewPad } from "./sound-pad";

export function ReceiveSoundPreview() {
  return <SoundPreviewPad name="Receive" sounds={[receiveSound]} />;
}
