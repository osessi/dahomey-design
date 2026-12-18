"use client";

/**
 * Feature grid demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CheckCheck, FileSearch, Receipt, ShieldCheck, Timer, Workflow } from "lucide-react";
import { FeatureGrid } from "@/registry/dahomey/knowns/blocks/marketing/feature-grid";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <FeatureGrid
        eyebrow="Fonctionnalités"
        title="Ce qui se passe en fin de mois"
        columns={3}
        features={[
          { icon: <Receipt />, title: "Rapprochement des reçus", text: "Chaque dépense est associée à son reçu par montant, date et commerçant." },
          { icon: <CheckCheck />, title: "Accords dans la discussion", text: "Les responsables valident depuis le message, sans ouvrir d'onglet." },
          { icon: <FileSearch />, title: "Règles lisibles", text: "Ce qui sort de la politique est signalé, avec la règle en clair." },
          { icon: <Timer />, title: "Clôture en deux jours", text: "Les écritures partent vers la comptabilité chaque nuit." },
          { icon: <Workflow />, title: "Plusieurs entités", text: "Une vue par filiale, une consolidation en un clic." },
          { icon: <ShieldCheck />, title: "Piste d'audit", text: "Qui a fait quoi, quand, avec la pièce jointe." },
        ]}
      />
    </div>
  );
}
