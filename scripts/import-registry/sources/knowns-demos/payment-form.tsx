"use client";

import { useState } from "react";
import { PaymentForm } from "@/components/ui/knowns/blocks/checkout/payment-form";
import { EMPTY_CARD } from "@/components/ui/knowns/blocks/checkout/checkout-utils";

export default function Demo() {
  const [draft, setDraft] = useState({ ...EMPTY_CARD, email: "aicha@atlantique-fret.example", name: "Aïcha Bello" });
  return (
    <div className="w-[420px]">
      <PaymentForm title="Paiement" value={draft} onChange={setDraft} onSubmit={() => {}} amount="98,40 €" payLabel="Payer 98,40 €" footnote="Paiement chiffré. Vous recevrez un reçu par courriel." />
    </div>
  );
}
