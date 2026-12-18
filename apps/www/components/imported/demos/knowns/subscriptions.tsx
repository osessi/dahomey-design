"use client";

/**
 * Subscriptions demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Subscriptions } from "@/registry/dahomey/knowns/blocks/expense/subscriptions";
import { CATEGORIES } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[620px]">
      <Subscriptions
        today="2026-12-18"
        categories={CATEGORIES}
        currency="EUR"
        locale="fr-FR"
        subscriptions={[
          { id: "s1", name: "Calme Focus", category: "office", amount: 11.99, cadence: "monthly", next: "2026-12-19", lastUsed: "2026-10-18", history: [11.99, 11.99, 11.99] },
          { id: "s2", name: "Nuage Pin", category: "software", amount: 23.2, cadence: "monthly", next: "2027-01-03", history: [19, 19, 23.2] },
          { id: "s3", name: "Musique Kora", category: "utilities", amount: 9.99, cadence: "monthly", next: "2026-12-22" },
          { id: "s4", name: "Atelier Design", category: "software", amount: 180, cadence: "yearly", next: "2027-01-14" },
        ]}
        defaultReminders={["s1"]}
        onCancel={() => {}}
      />
    </div>
  );
}
