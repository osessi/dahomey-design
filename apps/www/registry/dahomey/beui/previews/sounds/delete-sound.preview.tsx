"use client";

/**
 * Delete Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { deleteSound } from "../../lib/sounds/delete";
import { SoundPreviewPad } from "./sound-pad";

export function DeleteSoundPreview() {
  return <SoundPreviewPad name="Delete" sounds={[deleteSound]} />;
}
