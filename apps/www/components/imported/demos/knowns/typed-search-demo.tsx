"use client";

/**
 * Typed search demo demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TypedSearchDemo } from "@/registry/dahomey/knowns/blocks/marketing/typed-search-demo";

export default function Demo() {
  return (
    <div className="w-[560px]">
      <TypedSearchDemo
        label="Rechercher"
        placeholder="Rechercher dans l'espace"
        queries={[
          { query: "factures de novembre", results: [{ id: "1", title: "Factures T4.csv", meta: "Documents" }, { id: "2", title: "Relance facture Atlantique", meta: "Courriels" }] },
          { query: "note résiliation", results: [{ id: "3", title: "Note sur la résiliation", meta: "Produit" }, { id: "4", title: "Résiliations par cohorte", meta: "Analyse" }] },
          { query: "plan tarifs", results: [{ id: "5", title: "Plan de la page tarifs", meta: "Site" }] },
        ]}
      />
    </div>
  );
}
