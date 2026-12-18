"use client";

/**
 * Carte de partage terminal demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Terminal } from "@/registry/dahomey/ogimagecn/og/terminal";

const props = {
  "brand": "Atelier Lagune",
  "caption": "npx shadcn@latest add @dahomey/og-simple",
  "logo": "",
  "title": "Publiez de belles images de partage"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Terminal {...props} /></div>;
}
