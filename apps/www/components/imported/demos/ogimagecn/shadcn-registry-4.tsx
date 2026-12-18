"use client";

/**
 * Carte de bibliothèque centrée demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShadcnRegistry4 } from "@/registry/dahomey/ogimagecn/og/shadcn-registry-4";

const props = {
  "logo": "",
  "name": "Atelier Lagune",
  "title": "Découvrez des briques, des composants et des icônes animés pour des interfaces expressives",
  "url": "atelier-lagune.example"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><ShadcnRegistry4 {...props} /></div>;
}
