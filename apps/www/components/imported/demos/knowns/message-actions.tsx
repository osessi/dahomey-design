"use client";

/**
 * Message actions demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { MessageActions } from "@/registry/dahomey/knowns/message-actions/message-actions";

const TEXT = "La résiliation culmine au deuxième mois : 31 % des départs, quand la première facture tombe sans relance d'usage.";

export default function Demo() {
  const [version, setVersion] = useState(2);
  return (
    <div className="grid w-[520px] gap-2">
      <p className="rounded-xl bg-card p-4 text-sm">{TEXT}</p>
      <MessageActions
        text={TEXT}
        onRegenerate={() => {}}
        version={version}
        versions={3}
        onVersionChange={setVersion}
        onFeedback={() => {}}
        reasons={["Inexact", "Trop long", "Hors sujet", "Mauvais ton", "Autre"]}
        more={[
          { id: "partager", label: "Partager" },
          { id: "signaler", label: "Signaler", danger: true },
        ]}
        onMore={() => {}}
      />
    </div>
  );
}
