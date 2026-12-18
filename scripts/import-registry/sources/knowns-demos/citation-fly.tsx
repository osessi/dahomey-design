"use client";

import { CitationFly } from "@/components/ui/knowns/citation-fly/citation-fly";

export default function Demo() {
  return (
    <div className="w-[600px]">
      <CitationFly
        text="Les jours non utilisés deviennent un avoir sur la première facture [1], appliqué une seule fois [2]. Un siège retiré en cours de mois n'est pas remboursé [1, 3]."
        sources={[
          { id: "sieges", title: "Facturation des sièges et prorata", domain: "aide.exemple.com", quote: "Les jours non utilisés sont crédités sur la facture suivante.", meta: "Mis à jour le 12 nov." },
          { id: "notes", title: "Notes de facturation", domain: "notes.exemple.com" },
          { id: "cgv", title: "Conditions générales, article 7", domain: "exemple.com" },
        ]}
        defaultActive={1}
        sourcesLabel="Sources"
      />
    </div>
  );
}
