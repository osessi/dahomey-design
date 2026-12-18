"use client";

/**
 * Order summary demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { OrderSummary } from "@/registry/dahomey/knowns/blocks/checkout/order-summary";

export default function Demo() {
  return (
    <div className="w-[420px]">
      <OrderSummary
        title="Récapitulatif"
        currency="eur"
        locale="fr-FR"
        lines={[
          { id: "equipe", name: "Offre Équipe", detail: "3 sièges, facturés au mois", amount: 2400, quantity: 3 },
          { id: "historique", name: "Historique d'un an", detail: "Option", amount: 1000 },
        ]}
        tax={{ label: "TVA 20 %", rate: 0.2 }}
        onApplyPromo={async (code) => ({ code, label: "Semaine de lancement, −20 %", percentOff: 20 })}
        totalLabel="À payer aujourd'hui"
        note="Puis 82 € par mois hors taxes à partir du 30 décembre 2026. Résiliable à tout moment."
      />
    </div>
  );
}
