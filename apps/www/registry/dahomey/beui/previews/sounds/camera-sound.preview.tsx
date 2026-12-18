"use client";

/**
 * Camera Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { cameraSound } from "../../lib/sounds/camera";
import { SoundPreviewPad } from "./sound-pad";

export function CameraSoundPreview() {
  return <SoundPreviewPad name="Camera" sounds={[cameraSound]} />;
}
