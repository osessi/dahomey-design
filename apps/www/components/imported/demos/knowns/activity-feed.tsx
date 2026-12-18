"use client";

/**
 * Activity feed demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ActivityFeed } from "@/registry/dahomey/knowns/blocks/application/activity-feed";
import { face } from "./_kit";

const now = Date.now();
const min = 60_000;
const ITEMS = [
  { id: "1", at: now - 3 * min, type: "run", actor: { name: "Agent de relecture", agent: true }, verb: "a terminé", object: "la relecture de la v3.2", unread: true, project: "Boutique", snippet: "2 remarques, 0 bloquante." },
  { id: "2", at: now - 18 * min, type: "comment", actor: { name: "Aïcha Bello", src: face("Aicha") }, verb: "a commenté", object: "Note sur la résiliation", unread: true, project: "Produit", snippet: "On peut citer la cohorte d'octobre ?" },
  { id: "3", at: now - 52 * min, type: "approval", actor: { name: "Koffi Mensah", src: face("Koffi") }, verb: "a autorisé", object: "la publication dans #produit", project: "Produit" },
  { id: "4", at: now - 3 * 60 * min, type: "deploy", actor: { name: "Agent de mise en production", agent: true }, verb: "a déployé", object: "boutique@3.2.0", project: "Boutique" },
  { id: "5", at: now - 26 * 60 * min, type: "comment", actor: { name: "Nadia Houngbo", src: face("Nadia") }, verb: "a répondu à", object: "Plan de la page tarifs", project: "Site" },
];

export default function Demo() {
  return (
    <div className="w-[560px]">
      <ActivityFeed items={ITEMS} onMarkRead={() => {}} onMarkAllRead={() => {}} onOpen={() => {}} className="h-[480px]" />
    </div>
  );
}
