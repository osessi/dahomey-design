"use client";

/**
 * CTA section demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CTASection } from "@/registry/dahomey/knowns/blocks/marketing/cta-section";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <CTASection
        title="Essayez sur les dépenses du mois dernier"
        lead="Connectez un flux de cartes et voyez les reçus rapprochés en une dizaine de minutes. Sans carte bancaire."
        primary={{ label: "Essai de 14 jours", href: "#" }}
        secondary={{ label: "Parler à l'équipe", href: "#" }}
      />
    </div>
  );
}
