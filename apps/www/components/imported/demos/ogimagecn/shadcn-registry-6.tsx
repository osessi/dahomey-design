"use client";

/**
 * Carte de bibliothèque à grille demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShadcnRegistry6 } from "@/registry/dahomey/ogimagecn/og/shadcn-registry-6";

const props = {
  "brand": "Atelier Lagune",
  "description": "Des composants d'images de partage, rendus en image.",
  "logo": "",
  "title": "Composez vos propres images de partage"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><ShadcnRegistry6 {...props} /></div>;
}
