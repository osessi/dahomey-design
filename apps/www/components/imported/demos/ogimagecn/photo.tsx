"use client";

/**
 * Carte de partage photo demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Photo } from "@/registry/dahomey/ogimagecn/og/photo";

const props = {
  "brand": "Atelier Lagune",
  "image": "/demo-media/photos/ganvie-pirogue.webp",
  "label": "Voyage",
  "logo": "",
  "title": "À la poursuite de la lumière sur le lac Nokoué"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Photo {...props} /></div>;
}
