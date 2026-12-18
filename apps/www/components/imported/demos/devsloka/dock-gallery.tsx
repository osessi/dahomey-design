"use client";

/**
 * Dock Gallery demo, from Devsloka UI (https://ui.devsloka.in).
 * Copyright (c) 2025 devsloka. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Link from "next/link";
import { DockGallery, type DockGalleryItem } from "@/registry/dahomey/devsloka/ui/dock-gallery";

const photo = (id: string) => `${id}`;

// The same fictional team as the Team Carousel demo.
const items: DockGalleryItem[] = [
  { title: "Koffi Mensah", image: { src: photo("/demo-media/avatars/bot-orb.webp"), alt: "Portrait of Koffi Mensah" } },
  { title: "Aïcha Bello", image: { src: photo("/demo-media/avatars/bot-drone.webp"), alt: "Portrait of Aïcha Bello" } },
  { title: "Josué Wabi", image: { src: photo("/demo-media/avatars/bot-drone.webp"), alt: "Portrait of Josué Wabi" } },
  { title: "Léa Houssou", image: { src: photo("/demo-media/avatars/bot-capsule.webp"), alt: "Portrait of Léa Houssou" } },
  { title: "Mariam Ouédraogo", image: { src: photo("/demo-media/avatars/bot-monitor.webp"), alt: "Portrait of Mariam Ouédraogo" } },
  { title: "Togbé Lawson", image: { src: photo("/demo-media/avatars/bot-capsule.webp"), alt: "Portrait of Togbé Lawson" } },
  { title: "Sika Adjovi", image: { src: photo("/demo-media/avatars/bot-drone.webp"), alt: "Portrait of Sika Adjovi" } },
];

export default function DockGalleryDemo() {
  return (
    <DockGallery
      className="min-h-[34rem] max-w-5xl"
      items={items}
      header={
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1.4fr_auto]">
          <p className="flex items-start gap-2 text-2xl font-medium tracking-tight">
            Atelier Lagune
          </p>
          <div className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">Interfaces that move</p>
            Animated React components you copy into your project and own. Hover the row to
            bring any of them forward.
          </div>
          <nav aria-label="Demo" className="flex flex-col items-end gap-0.5 font-mono text-[0.625rem] tracking-wider uppercase">
            <Link href="/components" className="text-foreground">Components +</Link>
            <Link href="/blocks" className="text-muted-foreground hover:text-foreground">Blocks</Link>
            <a href="#" className="text-muted-foreground hover:text-foreground">Journal</a>
            <a href="#" className="text-muted-foreground hover:text-foreground">Contact</a>
          </nav>
        </div>
      }
    />
  );
}
