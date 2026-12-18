"use client";

/**
 * Transactions list demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TransactionsList } from "@/registry/dahomey/knowns/blocks/expense/transactions-list";
import { CATEGORIES } from "./_kit";

export default function Demo() {
  return (
    <div className="w-[640px]">
      <TransactionsList
        today="2026-12-18"
        categories={CATEGORIES}
        currency="EUR"
        locale="fr-FR"
        transactions={[
          { id: "t1", merchant: "Maquis Le Bélier", date: "2026-12-18", time: "12:40", amount: -142.6, category: "meals", account: "Carte 4821", note: "Déjeuner d'équipe", receipt: true },
          { id: "t2", merchant: "Taxi Cotonou", date: "2026-12-18", time: "09:05", amount: -18.4, category: "transport", account: "Carte 4821" },
          { id: "t3", merchant: "Hôtel du Lac", date: "2026-12-17", amount: -310, category: "travel", account: "Carte 7710", pending: true },
          { id: "t4", merchant: "Papeterie Ganhi", date: "2026-12-17", amount: -36.9, category: "office", account: "Carte 4821" },
          { id: "t5", merchant: "Remboursement : vol Air Golfe", date: "2026-12-16", amount: 64, category: "travel" },
        ]}
        onRecategorize={() => {}}
        onAttachReceipt={() => {}}
        onOpen={() => {}}
      />
    </div>
  );
}
