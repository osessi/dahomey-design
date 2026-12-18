/**
 * Hairline UI demo kit, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The demos' interface sounds: Kenney (CC0), served by the site's sound collection (/sons).
import { setUiSounds } from "@/registry/dahomey/hairline/ui-sounds";

const kenney = (slug: string) => `/sons/data/audio/${slug}.mp3`;

setUiSounds({
  fold: kenney("minimize-003"),
  unfold: kenney("maximize-003"),
  drop: kenney("drop-002"),
  tick: kenney("tick-001"),
  pop: kenney("pluck-001"),
  success: kenney("confirmation-003"),
  error: kenney("error-008"),
});

export {};
