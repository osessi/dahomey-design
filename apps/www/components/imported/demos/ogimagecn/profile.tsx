"use client";

/**
 * Carte de partage de profil demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Profile } from "@/registry/dahomey/ogimagecn/og/profile";

const props = {
  "avatar": "",
  "bio": "Je fabrique des outils pour le web ouvert. J'écris sur les systèmes de design, la performance et l'art de livrer vite.",
  "name": "Aïcha Bello",
  "role": "Fondatrice et ingénieure",
  "website": "aicha-bello.example"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Profile {...props} /></div>;
}
