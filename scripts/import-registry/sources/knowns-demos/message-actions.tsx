"use client";

import { useState } from "react";
import { MessageActions } from "@/components/ui/knowns/message-actions/message-actions";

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
