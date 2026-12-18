"use client";

/**
 * Share Menu demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShareMenu } from "@/registry/dahomey/uibrik/share-menu/share-menu";

// The page's usage example (its options are the component's defaults: copy link, download, print).
export default function Preview() {
  return <ShareMenu label="Share" duration={0.5} bounce={0} blur={4} />;
}
