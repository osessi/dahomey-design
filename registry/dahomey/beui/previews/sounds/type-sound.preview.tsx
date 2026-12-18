"use client";

/**
 * Type Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { typeSound } from "../../lib/sounds/type";
import { SoundPreviewPad } from "./sound-pad";

export function TypeSoundPreview() {
  return <SoundPreviewPad name="Type" sounds={[typeSound]} />;
}
