"use client";

/**
 * Carte de partage d'article demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Blog } from "@/registry/dahomey/ogimagecn/og/blog";

const props = {
  "author": "Aïcha Bello",
  "avatar": "",
  "brand": "Atelier Lagune",
  "category": "Technique",
  "excerpt": "Comment nous générons les images de partage au plus près des lecteurs, en quelques millisecondes.",
  "logo": "",
  "meta": "5 juin 2026 · 6 min de lecture",
  "title": "Des images de partage générées à la volée"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Blog {...props} /></div>;
}
