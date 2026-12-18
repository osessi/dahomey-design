"use client";

/**
 * Receipt card demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ReceiptCard } from "@/registry/dahomey/knowns/blocks/checkout/receipt-card";

export default function Demo() {
  return (
    <div className="w-[420px]">
      <ReceiptCard
        title="Paiement reçu"
        currency="eur"
        locale="fr-FR"
        lines={[
          { id: "equipe", name: "Offre Équipe", detail: "3 sièges, facturés au mois", amount: 2400, quantity: 3 },
          { id: "historique", name: "Historique d'un an", detail: "Option", amount: 1000 },
        ]}
        promo={{ code: "LANCEMENT20", label: "Semaine de lancement, −20 %", percentOff: 20 }}
        tax={{ label: "TVA 20 %", rate: 0.2 }}
        result={{ receiptNumber: "R-2048-1193", paidAt: new Date("2026-12-04T09:41:00Z"), method: { brand: "visa", last4: "4242" } }}
        merchant="Atelier Dahomey"
        email="aicha@atlantique-fret.example"
        downloadHref="#"
        onEmail={async () => {}}
      />
    </div>
  );
}
