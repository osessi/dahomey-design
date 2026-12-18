"use client";

import { TypedSearchDemo } from "@/components/ui/knowns/blocks/marketing/typed-search-demo";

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
