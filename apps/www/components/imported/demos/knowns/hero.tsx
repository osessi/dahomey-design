"use client";

/**
 * Hero demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { HeroCentered } from "@/registry/dahomey/knowns/blocks/marketing/hero";
import { DotSpotlight } from "@/registry/dahomey/knowns/blocks/backgrounds/dot-spotlight";
import { face } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[1200px]">
      <HeroCentered
        as="h2"
        eyebrow={{ badge: "Nouveau", label: "Rapports multi-entités", href: "#" }}
        title="Des notes de frais qui se classent seules"
        lead="Chaque dépense est rapprochée de son reçu, ce qui sort de la politique est signalé, et tout part en comptabilité chaque nuit."
        primary={{ label: "Essai de 14 jours", href: "#" }}
        secondary={{ label: "Voir le rapprochement", href: "#" }}
        proof={{ value: "2 140", label: "équipes finance clôturent le mois avec nous", avatars: ["Koffi", "Aicha", "Nadia", "Yao"].map(face) }}
        background={<DotSpotlight mask="radial" />}
      />
    </div>
  );
}
