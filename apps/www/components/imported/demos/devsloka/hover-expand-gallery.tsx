"use client";

/**
 * Hover Expand Gallery demo, from Devsloka UI (https://ui.devsloka.in).
 * Copyright (c) 2025 devsloka. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HoverExpandGallery, type HoverExpandItem } from "@/registry/dahomey/devsloka/ui/hover-expand-gallery";

const photo = (id: string) => `${id}`;

const styles: HoverExpandItem[] = [
  { label: "Black & White", image: { src: photo("/demo-media/photos/ganvie-mangrove.webp") }, imageClassName: "grayscale contrast-125" },
  { label: "Ink Bloom", image: { src: photo("/demo-media/photos/kente-bandes.webp") } },
  { label: "Portrait", image: { src: photo("/demo-media/photos/kente-metier.webp") } },
  { label: "Fluid", image: { src: photo("/demo-media/photos/ganvie-maison.webp") } },
  { label: "Editorial", image: { src: photo("/demo-media/photos/kente-motifs.webp") } },
  { label: "3D Render", image: { src: photo("/demo-media/photos/kente-metier.webp") } },
  { label: "Studio", image: { src: photo("/demo-media/photos/cotonou-plage.webp") }, imageClassName: "sepia-[.35]" },
  { label: "Gradient", image: { src: photo("/demo-media/photos/kente-motifs.webp") } },
  { label: "Natural Light", image: { src: photo("/demo-media/photos/cotonou-plage.webp") } },
  { label: "Blueprint", image: { src: photo("/demo-media/photos/kente-palmier.webp") }, imageClassName: "hue-rotate-180 saturate-150" },
];

export default function HoverExpandGalleryDemo() {
  return <HoverExpandGallery items={styles} className="max-w-4xl" />;
}
