"use client";

/**
 * Carte de partage éditoriale demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Editorial } from "@/registry/dahomey/ogimagecn/og/editorial";

const props = {
  "brand": "Atelier Lagune",
  "ghost": "",
  "kicker": "Essai",
  "logo": "",
  "meta": "Numéro 04",
  "title": "Dessiner au bord de la toile"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Editorial {...props} /></div>;
}
