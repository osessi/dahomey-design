"use client";

/**
 * Success Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { successSound } from "../../lib/sounds/success";
import { SoundPreviewPad } from "./sound-pad";

export function SuccessSoundPreview() {
  return <SoundPreviewPad name="Success" sounds={[successSound]} />;
}
