"use client";

/**
 * Github Stars Animation demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import GitHubStarsAnimation from "@/registry/dahomey/smoothui/github-stars-animation";

export default function GitHubStarsAnimationDemo() {
  return (
    <GitHubStarsAnimation
      maxAvatars={5}
      owner="educlopez"
      repo="smoothui"
      showAvatars
    />
  );
}
