"use client";

/**
 * Parallax Card demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ParallaxCard } from "@/registry/dahomey/knowns/parallax-card";

export default function Demo() {
  return (
    <div className="grid w-[640px] grid-cols-2 gap-3">
      <ParallaxCard tone="muted" grain media={<img src="/demo-media/render-kora.webp" alt="" className="h-40 w-auto" />} mediaSide="bottom" className="col-span-2 min-h-72">
        <h3 className="text-lg font-semibold">Confiez un ticket entier</h3>
        <p className="mt-1 max-w-xs text-sm text-muted-foreground">L'agent lit le contexte, propose un correctif et attend votre accord.</p>
      </ParallaxCard>
      <ParallaxCard tone="plain">
        <h3 className="font-semibold">Traces lisibles</h3>
        <p className="mt-1 text-sm text-muted-foreground">Chaque appel sur un même axe de temps.</p>
      </ParallaxCard>
      <ParallaxCard tone="accent" tint="var(--primary)">
        <h3 className="font-semibold">Accords en un geste</h3>
        <p className="mt-1 text-sm text-muted-foreground">Autoriser, refuser, toujours au clavier.</p>
      </ParallaxCard>
    </div>
  );
}
