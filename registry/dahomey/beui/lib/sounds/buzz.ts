/**
 * beUI, lib/sounds/buzz.ts, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { defineSound } from "./engine";

/** A short low haptic buzz, for rejected input, validation errors or boundary collisions. */
export const buzzSound = defineSound({
  name: "Buzz",
  duration: 0.09,
  room: 0.05,
  build: (v) => {
    v.tone({ type: "sawtooth", freq: 125, attack: 0.004, decay: 0.075, gain: 0.35 });
    v.strike({ freq: 95, material: "wood", decay: 0.07, gain: 0.4 });
  },
});
