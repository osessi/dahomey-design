"use client";

/**
 * Carte de bibliothèque à accent demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShadcnRegistry2 } from "@/registry/dahomey/ogimagecn/og/shadcn-registry-2";

const props = {
  "accent": "#4f46e5",
  "category": "Marketing",
  "items": [
    "Réutilisable",
    "Évolutif",
    "Assemblable"
  ],
  "logo": "",
  "name": "Atelier Lagune",
  "title": "Des composants animés pour des interactions fluides"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><ShadcnRegistry2 {...props} /></div>;
}
