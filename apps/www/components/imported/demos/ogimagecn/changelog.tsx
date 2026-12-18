"use client";

/**
 * Carte de partage des nouveautés demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Changelog } from "@/registry/dahomey/ogimagecn/og/changelog";

const props = {
  "brand": "Atelier Lagune",
  "date": "Juin 2026",
  "items": [
    "Sept nouveaux modèles de cartes",
    "Aperçus en direct dans le navigateur",
    "Installation en une commande"
  ],
  "logo": "",
  "title": "Nouveautés",
  "version": "v2.0"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Changelog {...props} /></div>;
}
