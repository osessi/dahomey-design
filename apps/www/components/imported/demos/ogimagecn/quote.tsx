"use client";

/**
 * Carte de partage de citation demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Quote } from "@/registry/dahomey/ogimagecn/og/quote";

const props = {
  "author": "Koffi Mensah",
  "avatar": "",
  "handle": "@koffi.mensah",
  "quote": "C'est de loin le moyen le plus rapide de publier de belles images de partage."
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Quote {...props} /></div>;
}
