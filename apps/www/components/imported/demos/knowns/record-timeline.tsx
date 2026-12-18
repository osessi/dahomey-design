"use client";

/**
 * Record timeline demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RecordTimeline } from "@/registry/dahomey/knowns/blocks/crm/record-timeline";
import type { TimelineEvent } from "@/registry/dahomey/knowns/blocks/crm/record-timeline-utils";
import { face } from "./_kit";

const EVENTS: TimelineEvent[] = [
  { id: "e1", kind: "email", at: "2026-12-04T09:12:00Z", title: "Proposition envoyée", body: "Ci-joint la proposition pour 40 sièges, valable jusqu'au 18 décembre.", author: "Koffi Mensah" },
  { id: "e2", kind: "stage", at: "2026-12-04T09:15:00Z", title: "Étape changée", from: "Qualifié", to: "Proposition", author: "Koffi Mensah" },
  { id: "e3", kind: "call", at: "2026-12-03T15:30:00Z", title: "Appel de cadrage", detail: "32 min", body: "Besoin principal : suivre les livraisons par entrepôt.", author: "Aïcha Bello" },
  { id: "e4", kind: "meeting", at: "2026-12-01T10:00:00Z", title: "Démo avec l'équipe logistique", detail: "45 min", author: "Nadia Houngbo" },
  { id: "e5", kind: "note", at: "2026-11-28T17:40:00Z", title: "Note", body: "Décision prise avant la fin du trimestre ; budget validé par la direction.", author: "Koffi Mensah" },
];

const AVATARS: Record<string, string> = { "Koffi Mensah": face("Koffi"), "Aïcha Bello": face("Aicha"), "Nadia Houngbo": face("Nadia") };

export default function Demo() {
  return (
    <div className="w-[640px]">
      <RecordTimeline title="Activité" events={EVENTS} today="2026-12-04" timeZone="Africa/Porto-Novo" avatarFor={(a) => AVATARS[a]} onAddNote={() => {}} />
    </div>
  );
}
