"use client";

/**
 * Warning Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { warningSound } from "../../lib/sounds/warning";
import { SoundPreviewPad } from "./sound-pad";

export function WarningSoundPreview() {
  return <SoundPreviewPad name="Warning" sounds={[warningSound]} />;
}
