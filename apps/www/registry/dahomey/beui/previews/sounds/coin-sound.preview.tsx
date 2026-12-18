"use client";

/**
 * Coin Sound, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { coinSound } from "../../lib/sounds/coin";
import { SoundPreviewPad } from "./sound-pad";

export function CoinSoundPreview() {
  return <SoundPreviewPad name="Coin" sounds={[coinSound]} />;
}
