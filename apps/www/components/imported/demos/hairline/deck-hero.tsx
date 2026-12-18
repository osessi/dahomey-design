"use client";

/**
 * Deck hero demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: project covers are CC0 photographs (Wikimedia Commons, see THIRD_PARTY.md).
import { DeckHero } from "@/registry/dahomey/hairline/deck-hero";

export default function Demo() {
  return (
    <DeckHero
      brand="Atelier Nokoué"
      headline={["Des sites qui", "vendent le produit"]}
      highlight="vendent"
      subheadline="Atelier Nokoué conçoit et construit les sites de lancement des entreprises du logiciel."
      primaryAction={{ label: "Démarrer un projet", href: "#" }}
      projects={[
        { name: "Ganvié", kind: "Tourisme", year: "2026", result: "+31 % de réservations", image: "/demo-media/photos/ganvie-maison.webp", alt: "Maison sur pilotis à Ganvié", href: "#" },
        { name: "Tafi", kind: "Textile", year: "2026", result: "2,4× plus de commandes", image: "/demo-media/photos/kente-tafi.webp", alt: "Étoffes de kente aux motifs colorés", href: "#" },
        { name: "Ouidah", kind: "Musée", year: "2025", result: "+18 % de visites", image: "/demo-media/photos/ouidah-fresque.webp", alt: "Fresque murale à Ouidah", href: "#" },
      ]}
    />
  );
}
