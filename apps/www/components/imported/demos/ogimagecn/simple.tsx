"use client";

/**
 * Carte de partage simple demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Simple } from "@/registry/dahomey/ogimagecn/og/simple";

const props = {
  "brand": "Atelier Lagune",
  "description": "Des cartes de partage pour vos pages, à copier, coller et publier.",
  "label": "Open Graph",
  "logo": "",
  "title": "De belles images de partage, en composants"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Simple {...props} /></div>;
}
