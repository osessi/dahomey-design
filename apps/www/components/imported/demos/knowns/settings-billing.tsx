"use client";

/**
 * Billing settings demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { BillingSettings } from "@/registry/dahomey/knowns/blocks/settings/settings-billing";

export default function Demo() {
  return (
    <div className="w-[860px]">
      <BillingSettings
        locale="fr-FR"
        plan={{ name: "Équipe", amount: 7200, currency: "eur", interval: "month", status: "active", periodEnd: "2026-12-30", quantity: { value: 3, unit: "sièges" } }}
        usage={[
          { label: "Exécutions", used: 8_420, limit: 10_000 },
          { label: "Stockage des traces", used: 3.2, limit: 10, format: (n) => `${n} Go` },
        ]}
        paymentMethod={{ brand: "visa", last4: "4242", expMonth: 8, expYear: 2028 }}
        invoices={[
          { id: "i3", number: "F-2026-011", date: "2026-11-30", amount: 7200, currency: "eur", status: "paid", href: "#" },
          { id: "i2", number: "F-2026-010", date: "2026-10-30", amount: 7200, currency: "eur", status: "paid", href: "#" },
          { id: "i1", number: "F-2026-009", date: "2026-09-30", amount: 4800, currency: "eur", status: "refunded", href: "#" },
        ]}
        onChangePlan={() => {}}
        onManageBilling={() => {}}
        onUpdatePayment={() => {}}
      />
    </div>
  );
}
