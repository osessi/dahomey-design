"use client";

/**
 * Image Card demo, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ImageCard } from "@/registry/dahomey/neumorphism/image-card";

export default function Example() {
  return <ImageCard src="/demo-media/photos/ganvie-maison.webp" alt="A stilt house on Lake Nokoué" caption="Ganvié, Lake Nokoué" />;
}