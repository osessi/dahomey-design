"use client";

/**
 * Bento de médias qui se recompose demo, from DavinciUI (https://www.davinciui.com).
 * Copyright (c) 2026 Manthan Sorkhade. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CMSMediaBento } from "@/registry/dahomey/davinciui/cms-media-bento";

// DavinciUI's demo with Dahomey's photos of Bénin: the bento recomposes around the tile you hover.
const items = [
  { src: "/demo-media/photos/ganvie-lac.webp", title: "Le lac Nokoué", category: "Ganvié", alt: "Le lac Nokoué à Ganvié" },
  { src: "/demo-media/photos/kente-metier.webp", title: "Le métier à tisser", category: "Kenté", alt: "Un métier à tisser le kenté" },
  { src: "/demo-media/photos/ouidah-fresque.webp", title: "La fresque", category: "Ouidah", alt: "Une fresque à Ouidah" },
  { src: "/demo-media/photos/ganvie-pirogue.webp", title: "La pirogue", category: "Ganvié", alt: "Une pirogue sur le lac" },
  { src: "/demo-media/photos/cotonou-plage.webp", title: "La plage", category: "Cotonou", alt: "La plage de Cotonou" },
  { src: "/demo-media/photos/abomey-bougainvillier.webp", title: "Le bougainvillier", category: "Abomey", alt: "Un bougainvillier à Abomey" },
  { src: "/demo-media/photos/kente-motifs.webp", title: "Les motifs", category: "Kenté", alt: "Des motifs de kenté" },
  { src: "/demo-media/photos/ouidah-tata.webp", title: "La tata", category: "Ouidah", alt: "Une maison tata" },
];

export default function Preview() {
  return (
    <div className="mx-auto w-[960px] p-4">
      <CMSMediaBento items={items} captions="hover" minHeight={520} background="var(--background)" />
    </div>
  );
}
