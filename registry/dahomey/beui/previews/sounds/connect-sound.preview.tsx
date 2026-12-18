"use client";

/**
 * Connect Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { connectSound } from "../../lib/sounds/connect";
import { SoundPreviewPad } from "./sound-pad";

export function ConnectSoundPreview() {
  return <SoundPreviewPad name="Connect" sounds={[connectSound]} />;
}
