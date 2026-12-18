"use client";

/**
 * Carte de partage produit demo, from ogimagecn (https://ogimagecn.com).
 * Copyright (c) 2026 Shadcn Labs. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Product } from "@/registry/dahomey/ogimagecn/og/product";

const props = {
  "brand": "Atelier Lagune",
  "description": "Façonnée à la main à Sè, cuite au bois et polie à la pierre.",
  "image": "/demo-media/produits/jar.webp",
  "logo": "",
  "price": "49 €",
  "title": "Jarre en terre cuite"
};

export default function Demo() {
  return <div data-og-card="" style={{ width: 1200, height: 630, display: "flex" }}><Product {...props} /></div>;
}
