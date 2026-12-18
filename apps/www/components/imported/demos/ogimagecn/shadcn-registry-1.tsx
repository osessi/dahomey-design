"use client";

/**
 * Carte de bibliothèque de composants demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShadcnRegistry1 } from "@/registry/dahomey/ogimagecn/og/shadcn-registry-1";

const props = {
  "description": "Des composants soignés, accessibles, prêts à installer dans votre projet.",
  "items": [
    "160 composants",
    "code ouvert",
    "accessible"
  ],
  "logo": "",
  "name": "Atelier Lagune",
  "url": "atelier-lagune.example"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><ShadcnRegistry1 {...props} /></div>;
}
