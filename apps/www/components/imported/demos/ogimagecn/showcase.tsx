"use client";

/**
 * Carte de partage vitrine demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Showcase } from "@/registry/dahomey/ogimagecn/og/showcase";

const props = {
  "accent": "#6366f1",
  "subtitle": "Le tableau de bord qui réunit chaque indicateur dans une seule vue, au calme.",
  "title": "Pilotez votre activité plus sereinement",
  "url": "app.atelier-lagune.example"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Showcase {...props} /></div>;
}
