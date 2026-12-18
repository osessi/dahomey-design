"use client";

/**
 * Contact section demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ContactSection, MethodIcons } from "@/registry/dahomey/knowns/blocks/marketing/contact-section";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <ContactSection
        topics={["Question générale", "Ventes", "Support", "Partenariat"]}
        methods={[
          { label: "Courriel", value: "bonjour@dahomey.example", href: "mailto:bonjour@dahomey.example", icon: MethodIcons.email },
          { label: "Bureau", value: "Rue 12.054, Cotonou", icon: MethodIcons.office, note: "Du lundi au vendredi, 9 h à 17 h" },
        ]}
        onSubmit={async () => undefined}
      />
    </div>
  );
}
