"use client";

/**
 * Comment demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CommentThread } from "@/registry/dahomey/knowns/comment/comment";
import { face } from "./_kit";

const aicha = { id: "aicha", name: "Aïcha Bello", avatar: face("Aicha"), role: "Produit" };
const koffi = { id: "koffi", name: "Koffi Mensah", avatar: face("Koffi") };
const agent = { id: "redaction", name: "Rédaction", kind: "agent" as const, role: "Agent" };
const now = Date.now();

export default function Demo() {
  return (
    <div className="w-[520px]">
      <CommentThread
        title="Texte d'accueil, étape 2"
        me="koffi"
        lastReadAt={now - 30 * 60_000}
        people={[aicha, koffi, agent]}
        comments={[
          { id: "c1", author: aicha, time: "il y a 2 h", at: now - 2 * 3600_000, body: "« Connectez votre premier agent » me semble trop technique pour cette étape.", reactions: [{ emoji: "👍", count: 2 }] },
          { id: "c2", author: agent, time: "il y a 1 h", at: now - 3600_000, body: "Proposition : « Ajoutez un assistant qui travaille pour vous ». 7 mots, sans jargon." },
          { id: "c3", author: koffi, time: "il y a 12 min", at: now - 12 * 60_000, body: "@Aïcha Bello ça te va ? On peut le tester sur la cohorte de décembre.", edited: true },
        ]}
        onReply={() => {}}
        onReact={() => {}}
        onResolve={() => {}}
      />
    </div>
  );
}
