"use client";

/**
 * Notify Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { notifySound } from "../../lib/sounds/notify";
import { SoundPreviewPad } from "./sound-pad";

export function NotifySoundPreview() {
  return <SoundPreviewPad name="Notify" sounds={[notifySound]} />;
}
