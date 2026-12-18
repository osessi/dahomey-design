"use client";

/**
 * Laptop Closes on Scroll demo, from Devsloka UI (https://ui.devsloka.in).
 * Copyright (c) 2025 devsloka. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import Image from "next/image";
import { AnimatedMacBook } from "@/registry/dahomey/devsloka/ui/laptop-closes-on-scroll";

export default function AnimatedLaptopDemo() {
  return (
    <div className="w-full bg-background text-foreground">
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">Your metrics, at a glance</h2>
        <p className="mt-2 text-muted-foreground">Keep scrolling to close the lid.</p>
      </div>

      <AnimatedMacBook color="space">
        <Image
          src="/demo-media/photos/pervenche.webp"
          alt="Analytics dashboard with line and bar charts of weekly traffic"
          fill
          sizes="(min-width: 1024px) 800px, 90vw"
          className="object-cover"
        />
      </AnimatedMacBook>

      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-muted-foreground">Pass any image or live UI as children.</p>
      </div>
    </div>
  );
}
