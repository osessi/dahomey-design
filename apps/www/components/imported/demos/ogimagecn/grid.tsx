"use client";

/**
 * Carte de partage à grille demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Grid } from "@/registry/dahomey/ogimagecn/og/grid";

const props = {
  "brand": "Atelier Lagune",
  "description": "Des composants assemblables, rendus en image au moment du partage.",
  "logo": "",
  "title": "Composez vos propres images de partage"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Grid {...props} /></div>;
}
