"use client";

/**
 * Team grid demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TeamGrid } from "@/registry/dahomey/knowns/blocks/marketing/team-grid";
import { face } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <TeamGrid
        eyebrow="Équipe"
        title="Six personnes, six villes"
        members={[
          { name: "Koffi Mensah", role: "Fondateur, ingénierie", meta: "Cotonou", avatar: face("Koffi"), bio: "Construit le moteur d'exécution des agents.", links: [{ href: "https://koffi.example" }] },
          { name: "Aïcha Bello", role: "Produit", meta: "Lomé", avatar: face("Aicha"), bio: "Transforme les retours clients en feuille de route." },
          { name: "Nadia Houngbo", role: "Conception", meta: "Porto-Novo", avatar: face("Nadia"), bio: "Dessine les écrans que les agents remplissent." },
          { name: "Yao Adjovi", role: "Infrastructure", meta: "Accra", avatar: face("Yao"), bio: "Garde les traces rapides et les coûts bas." },
          { name: "Fatou Diallo", role: "Support", meta: "Dakar", avatar: face("Fatou"), bio: "Répond en moins de deux heures, en trois langues." },
          { name: "Jules Agbo", role: "Ventes", meta: "Abidjan", avatar: face("Jules"), bio: "Accompagne les équipes de la démo au déploiement." },
        ]}
      />
    </div>
  );
}
