"use client";

/**
 * Approval Queue, from karaUI (https://karaui.kamisama-v0.my.id).
 * Copyright (c) 2026 Saurabh Chauhan (beUI, original work), Copyright (c) 2026 kara (karaUI). MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import { type ApprovalRequest, ApprovalQueue } from "../../motion/approval-queue";

type Seed = Omit<ApprovalRequest, "createdAt" | "status"> & { minutesAgo: number };

const SEEDS: Seed[] = [
  { id: "r1", kind: "expense", title: "Team offsite dinner", requester: { name: "Aïcha Bello" }, amount: 1240, details: "Marketing · 14 guests", priority: "high", minutesAgo: 190 },
  { id: "r2", kind: "access", title: "Admin on billing", requester: { name: "Koffi Mensah" }, details: "Payments dashboard · 30 days", priority: "urgent", minutesAgo: 42 },
  { id: "r3", kind: "deploy", title: "api-gateway v2.14.0", requester: { name: "Deploy Bot" }, details: "production · 3 services", priority: "normal", minutesAgo: 12 },
  { id: "r4", kind: "purchase", title: "Design tool seats ×5", requester: { name: "Nadia Houngbo" }, amount: 900, details: "Annual plan", priority: "normal", minutesAgo: 600 },
  { id: "r5", kind: "time-off", title: "Vacation Nov 3–7", requester: { name: "Yao Adjovi" }, details: "5 working days", priority: "low", minutesAgo: 1500 },
  { id: "r6", kind: "expense", title: "Conference travel", requester: { name: "Fifamè Dossou" }, amount: 2310, details: "Design summit · flights + hotel", priority: "high", minutesAgo: 75 },
  { id: "r7", kind: "access", title: "Read-only prod DB", requester: { name: "Kossi Agbo" }, details: "Incident #4821", priority: "urgent", minutesAgo: 6 },
];

const RESOLVED: Seed[] = [
  { id: "r8", kind: "deploy", title: "web v5.2.1", requester: { name: "Deploy Bot" }, details: "production", priority: "normal", minutesAgo: 2900 },
  { id: "r9", kind: "expense", title: "Client lunch", requester: { name: "Aïcha Bello" }, amount: 186, details: "Sales", priority: "low", minutesAgo: 3100 },
];

export function ApprovalQueuePreview() {
  // Ages are relative to "now", so the demo queue is built after mount.
  const [requests, setRequests] = useState<ApprovalRequest[]>([]);
  useEffect(() => {
    const now = Date.now();
    const at = ({ minutesAgo, ...rest }: Seed) => ({ ...rest, createdAt: now - minutesAgo * 60_000 });
    setRequests([
      ...SEEDS.map((s) => ({ ...at(s), status: "pending" as const })),
      { ...at(RESOLVED[0]), status: "approved" },
      { ...at(RESOLVED[1]), status: "rejected", reason: "Needs a receipt" },
    ]);
  }, []);

  return (
    <div className="w-full max-w-[38rem] p-1">
      <ApprovalQueue requests={requests} onRequestsChange={setRequests} listHeight="19rem" />
    </div>
  );
}
