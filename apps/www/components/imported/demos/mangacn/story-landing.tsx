"use client";

/**
 * Story landing demo, from mangacn (https://mangacn.romain-sonnet.fr).
 * Copyright (c) 2026 Romcharted. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// The story landing as mangacn's showcase passes it (site/src/block-art.tsx): its pictures from the « Mapless » series.
import { StoryLanding } from "@/registry/dahomey/mangacn/blocks/story-landing/story-landing"
import { artSrc } from "./mapless"

export default function Preview() {
  return <StoryLanding art={{ cover: artSrc("suzu-portrait", 360), guide: artSrc("suzu-face", 96), reader: artSrc("kuro", 96) }} />
}
