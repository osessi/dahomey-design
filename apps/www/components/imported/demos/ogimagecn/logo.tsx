"use client";

/**
 * Carte de partage logo demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Logo } from "@/registry/dahomey/ogimagecn/og/logo";

const props = {
  "background": "#09090b",
  "brand": "Atelier Lagune",
  "logo": "",
  "monogram": "",
  "tagline": "Des images de partage, en composants"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Logo {...props} /></div>;
}
