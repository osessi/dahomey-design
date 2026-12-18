"use client";

/**
 * Carte de partage minimaliste demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MinimalBrand } from "@/registry/dahomey/ogimagecn/og/minimal-brand";

const props = {
  "brand": "Atelier Lagune",
  "logo": "",
  "tagline": "Des images de partage, en composants"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><MinimalBrand {...props} /></div>;
}
