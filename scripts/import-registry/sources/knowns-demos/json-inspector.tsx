"use client";

import { JsonInspector } from "@/components/ui/knowns/json-inspector/json-inspector";

const event = {
  type: "commande.expediee",
  id: "evt_8QhX2",
  creeLe: "2026-12-04T09:41:12Z",
  donnees: {
    commande: { id: "cmd_1042", total: 12900, devise: "XOF", articles: [{ ref: "KORA-01", quantite: 1 }, { ref: "TAM-03", quantite: 2 }] },
    livraison: { transporteur: "Colis Express", suivi: "CE-58201-BJ", ville: "Cotonou", estimee: "2026-12-06" },
  },
  essais: 1,
  test: false,
};

export default function Demo() {
  return (
    <div className="w-[560px]">
      <JsonInspector value={event} label="commande.expediee" meta="1,2 Ko" defaultExpandDepth={2} height={340} pathRoot="$" />
    </div>
  );
}
