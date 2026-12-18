"use client";

/**
 * Footer wordmark demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FooterWordmark } from "@/registry/dahomey/knowns/blocks/marketing/footer-wordmark";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <FooterWordmark
        word="Dahomey"
        tagline="Un logiciel calme pour des équipes animées."
        links={[{ label: "Tarifs", href: "#" }, { label: "Documentation", href: "#" }, { label: "Contact", href: "#" }]}
        copyright="© 2026 Dahomey"
        legal={[{ label: "Confidentialité", href: "#" }, { label: "Conditions", href: "#" }]}
      />
    </div>
  );
}
