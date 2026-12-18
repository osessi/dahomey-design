"use client";

/**
 * Fiche Step Repeat demo, from Helpmarq (ns-ui) (https://design.helpmarq.com).
 * Copyright (c) 2026 Nikolas Sapalidis. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FicheStepRepeat } from "@/registry/dahomey/helpmarq/fiche-step-repeat";

export default function FicheStepRepeatDemo() {
  return (
    <div className="flex min-h-screen flex-col items-center gap-8 px-6 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">
        ns-ui / fiche-step-repeat
      </p>
      <div className="aspect-[4/3] w-full max-w-2xl rounded-md border border-border bg-background p-4">
        <FicheStepRepeat reductionRatio={24} images={[{"src":"/demo-media/photos/ganvie-maison.webp","alt":""},{"src":"/demo-media/photos/kente-tafi.webp","alt":""},{"src":"/demo-media/produits/djembe.webp","alt":""},{"src":"/demo-media/photos/ouidah-fresque.webp","alt":""},{"src":"/demo-media/photos/ganvie-pirogue.webp","alt":""},{"src":"/demo-media/produits/kora.webp","alt":""},{"src":"/demo-media/photos/cotonou-plage.webp","alt":""},{"src":"/demo-media/photos/kente-variete.webp","alt":""},{"src":"/demo-media/produits/mask.webp","alt":""},{"src":"/demo-media/photos/ganvie-restaurant.webp","alt":""},{"src":"/demo-media/photos/cotonou-fleurs.webp","alt":""},{"src":"/demo-media/produits/calabash.webp","alt":""},{"src":"/demo-media/photos/ouidah-tata.webp","alt":""},{"src":"/demo-media/photos/kente-metier.webp","alt":""},{"src":"/demo-media/produits/stool.webp","alt":""},{"src":"/demo-media/photos/ganvie-mangrove.webp","alt":""},{"src":"/demo-media/photos/pervenche.webp","alt":""},{"src":"/demo-media/produits/jar.webp","alt":""},{"src":"/demo-media/photos/ganvie-lac.webp","alt":""},{"src":"/demo-media/photos/kente-bandes.webp","alt":""},{"src":"/demo-media/produits/cowrie.webp","alt":""}]} />
      </div>
      <p className="max-w-md text-center text-xs text-muted-foreground">
        A thumbnail grid populates in strict raster order, one cell per
        exposure flash, then an index strip types in once the sheet is full.
      </p>
    </div>
  );
}
