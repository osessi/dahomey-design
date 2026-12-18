"use client";

/**
 * Conversation list demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { ConversationList } from "@/registry/dahomey/knowns/blocks/chat/conversation-list";

const day = 86_400_000;
const now = Date.now();
const CHATS = [
  { id: "1", title: "Pistes contre la résiliation", updatedAt: now - 20 * 60_000, pinned: true },
  { id: "2", title: "Notes de version 3.2", updatedAt: now - 2 * 3600_000 },
  { id: "3", title: "Comparer deux outils de suivi", updatedAt: now - 5 * 3600_000 },
  { id: "4", title: "Brouillon de courriel au client Atlantique", updatedAt: now - day - 3600_000 },
  { id: "5", title: "Requête SQL par cohorte", updatedAt: now - day - 7200_000 },
  { id: "6", title: "Plan de la page tarifs", updatedAt: now - 4 * day },
  { id: "7", title: "Résumé des entretiens de novembre", updatedAt: now - 9 * day },
];

export default function Demo() {
  const [active, setActive] = useState<string | null>("2");
  return (
    <div className="h-[440px] w-[320px] rounded-xl bg-card p-2">
      <ConversationList conversations={CHATS} activeId={active} onSelect={setActive} onRename={() => {}} onPin={() => {}} onDelete={() => {}} searchPlaceholder="Rechercher" now={now} />
    </div>
  );
}
