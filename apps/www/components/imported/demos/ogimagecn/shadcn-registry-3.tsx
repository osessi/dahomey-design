"use client";

/**
 * Carte de bibliothèque à texte fantôme demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ShadcnRegistry3 } from "@/registry/dahomey/ogimagecn/og/shadcn-registry-3";

const props = {
  "credit": "Conçu par Atelier Lagune",
  "ghost": "LAGUNE",
  "logo": "",
  "title": "Des composants libres et soignés, prêts pour votre prochain projet"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><ShadcnRegistry3 {...props} /></div>;
}
