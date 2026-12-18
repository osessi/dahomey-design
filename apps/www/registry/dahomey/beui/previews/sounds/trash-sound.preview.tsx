"use client";

/**
 * Trash Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { trashSound } from "../../lib/sounds/trash";
import { SoundPreviewPad } from "./sound-pad";

export function TrashSoundPreview() {
  return <SoundPreviewPad name="Trash" sounds={[trashSound]} />;
}
