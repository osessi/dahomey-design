"use client";

/**
 * Carrousel à mise au point demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FocusCarousel } from "@/registry/dahomey/davinciui/focus-carousel";

// DavinciUI's demo with Dahomey's photos of Bénin: one photo in focus, the others blurred and grey.
const items = [
  { id: "ganvie", title: "Ganvié", subtitle: "Le lac Nokoué", image: { src: "/demo-media/photos/ganvie-lac.webp", alt: "Le lac Nokoué" } },
  { id: "kente", title: "Kenté", subtitle: "Le métier à tisser", image: { src: "/demo-media/photos/kente-metier.webp", alt: "Un métier à tisser" } },
  { id: "ouidah", title: "Ouidah", subtitle: "La fresque", image: { src: "/demo-media/photos/ouidah-fresque.webp", alt: "Une fresque" } },
  { id: "cotonou", title: "Cotonou", subtitle: "La plage", image: { src: "/demo-media/photos/cotonou-plage.webp", alt: "La plage" } },
  { id: "abomey", title: "Abomey", subtitle: "Le bougainvillier", image: { src: "/demo-media/photos/abomey-bougainvillier.webp", alt: "Un bougainvillier" } },
];

export default function Preview() {
  return (
    <div className="mx-auto w-[900px] py-6">
      <FocusCarousel items={items} showToggle={false} />
    </div>
  );
}
