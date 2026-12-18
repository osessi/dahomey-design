"use client";

/**
 * Tide footer demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: the logo is drawn with the theme tokens.
import { TideFooter } from "@/registry/dahomey/hairline/tide-footer";

export default function Demo() {
  return (
    <TideFooter
      wordmark="Nokoué"
      logo={
        <svg viewBox="0 0 32 32" className="size-8" aria-hidden="true">
          <rect width="32" height="32" rx="8" className="fill-primary" />
          <path d="M8 20c3-4 5-4 8 0s5 4 8 0M8 13c3-4 5-4 8 0s5 4 8 0" fill="none" strokeWidth="2.2" strokeLinecap="round" className="stroke-primary-foreground" />
        </svg>
      }
      tagline="Le suivi des versions pour les équipes qui livrent chaque jour."
      contact={{ label: "bonjour@nokoue.dev", href: "mailto:bonjour@nokoue.dev" }}
      columns={[{ title: "Produit", links: [{ label: "Tarifs", href: "#" }, { label: "Journal", href: "#" }] }]}
      legal="© 2026 Nokoué"
    />
  );
}
