"use client";

/**
 * Cookie consent demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CookieConsent } from "@/registry/dahomey/knowns/blocks/consent/cookie-consent";

export default function Demo() {
  return (
    <div className="relative h-[420px] w-[760px] overflow-hidden rounded-xl bg-background [transform:translateZ(0)]">
      <div aria-hidden="true" className="grid gap-3 p-8">
        <div className="h-6 w-64 rounded bg-surface-2" />
        <div className="h-3 w-96 rounded bg-surface-1" />
        <div className="h-3 w-80 rounded bg-surface-1" />
        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="h-28 rounded-lg bg-surface-1" />
          <div className="h-28 rounded-lg bg-surface-1" />
          <div className="h-28 rounded-lg bg-surface-1" />
        </div>
      </div>
      <CookieConsent
        storageKey={null}
        title="Nous utilisons des cookies"
        description="Les cookies nécessaires font fonctionner le site. Avec votre accord, nous mesurons aussi l'audience pour l'améliorer."
        policy={{ label: "Politique des cookies", href: "#" }}
        categories={[
          { id: "necessary", label: "Nécessaires", description: "Connexion, panier, sécurité.", required: true },
          { id: "analytics", label: "Mesure d'audience", description: "Pages vues, sans profil publicitaire." },
          { id: "marketing", label: "Marketing", description: "Mesurer nos campagnes." },
        ]}
      />
    </div>
  );
}
