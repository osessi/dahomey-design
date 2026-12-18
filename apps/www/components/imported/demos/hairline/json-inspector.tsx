"use client";

/**
 * JSON inspector demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: a sample webhook payload.
import { JsonInspector } from "@/registry/dahomey/hairline/json-inspector";

const event = {
  id: "evt_3QmZ8kLx",
  type: "invoice.paid",
  created: 1764835200,
  livemode: false,
  data: {
    invoice: { id: "in_1Pq7", number: "NOK-0042", currency: "xof", amount_paid: 125000, paid: true, customer: { id: "cus_A9", name: "Atelier Nokoué", email: null } },
    lines: [
      { description: "Abonnement Studio, décembre", amount: 100000 },
      { description: "Sièges supplémentaires × 5", amount: 25000 },
    ],
  },
};

export default function Demo() {
  return (
    <div className="w-[520px] max-w-full">
      <JsonInspector title="invoice.paid" data={event} expandDepth={2} maxHeight={300} />
    </div>
  );
}
