"use client";

/**
 * Carte de partage chiffre clé demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Stat } from "@/registry/dahomey/ogimagecn/og/stat";

const props = {
  "brand": "Atelier Lagune",
  "caption": "Images de partage générées cette année.",
  "label": "Images rendues",
  "logo": "",
  "trend": "+24 %",
  "value": "10 M+"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Stat {...props} /></div>;
}
