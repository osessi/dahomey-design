"use client";

/**
 * Marquee demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Marquee from "@/registry/dahomey/neobrutal/marquee";

const features = ["Thick borders", "Hard shadows", "Pressable buttons"];

export default function MarqueeDemo() {
  return <Marquee items={features} />;
}
