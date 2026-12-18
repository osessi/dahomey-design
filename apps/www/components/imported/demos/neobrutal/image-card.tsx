"use client";

/**
 * Image card demo, from neobrutal-ui (https://neobrutal-ui.andongmin.com).
 * Copyright (c) 2023 Samuel Breznjak. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import ImageCard from "@/registry/dahomey/neobrutal/image-card";

export default function ImageCardDemo() {
  return (
    <ImageCard
      caption="Pirogues on Lake Nokoué"
      imageUrl="/demo-media/photos/ganvie-pirogue.webp"
      alt="Pirogues moored at Ganvié"
      className="w-full max-w-sm [&_img]:aspect-auto"
    />
  );
}
