"use client";

/**
 * Carte de partage d'évènement demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Event } from "@/registry/dahomey/ogimagecn/og/event";

const props = {
  "brand": "Atelier Lagune",
  "date": "5 juin 2026 · 10:00",
  "label": "En direct",
  "location": "En ligne",
  "logo": "",
  "title": "Publier de belles images de partage à grande échelle"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Event {...props} /></div>;
}
