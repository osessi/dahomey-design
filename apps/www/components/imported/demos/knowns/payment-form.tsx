"use client";

/**
 * Payment form demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { PaymentForm } from "@/registry/dahomey/knowns/blocks/checkout/payment-form";
import { EMPTY_CARD } from "@/registry/dahomey/knowns/blocks/checkout/checkout-utils";

export default function Demo() {
  const [draft, setDraft] = useState({ ...EMPTY_CARD, email: "aicha@atlantique-fret.example", name: "Aïcha Bello" });
  return (
    <div className="w-[420px]">
      <PaymentForm title="Paiement" value={draft} onChange={setDraft} onSubmit={() => {}} amount="98,40 €" payLabel="Payer 98,40 €" footnote="Paiement chiffré. Vous recevrez un reçu par courriel." />
    </div>
  );
}
