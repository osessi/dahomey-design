"use client";

/**
 * Carte de partage de recette demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Recipe } from "@/registry/dahomey/ogimagecn/og/recipe";

const props = {
  "brand": "Atelier Lagune",
  "description": "Tomates confites, ail et basilic, sautés avec des pâtes dans une seule poêle.",
  "duration": "25 min",
  "logo": "",
  "servings": "Pour 4",
  "title": "Pâtes tomate-basilic en une poêle"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Recipe {...props} /></div>;
}
