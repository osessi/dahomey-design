"use client";

/**
 * Expanding gallery demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: CC0 photographs of Ganvié and Ouidah (Wikimedia Commons, see THIRD_PARTY.md).
import { ExpandingGallery } from "@/registry/dahomey/hairline/expanding-gallery";

export default function Demo() {
  return (
    <ExpandingGallery
      label="Carnet de route"
      images={[
        { id: "maison", src: "/demo-media/photos/ganvie-maison.webp", alt: "Maison en bois sur pilotis au-dessus du lac Nokoué", title: "Maison sur pilotis", width: 1280, height: 720, meta: "Ganvié · 2025" },
        { id: "pirogue", src: "/demo-media/photos/ganvie-pirogue.webp", alt: "Pirogue peinte chargée de marchandises", title: "Le marché flottant", width: 1280, height: 720, meta: "Ganvié · 2025" },
        { id: "fresque", src: "/demo-media/photos/ouidah-fresque.webp", alt: "Fresque murale colorée le long d'une rue", title: "Fresque de Ouidah", width: 1280, height: 960, meta: "Ouidah" },
      ]}
    />
  );
}
