"use client";

import * as React from "react";
import { RecipientsEditor } from "@/components/dahomey/sign/recipients-editor";
import type { Recipient } from "@/components/dahomey/sign/sign-core";

export default function RecipientsEditorDemo() {
  const [recipients, setRecipients] = React.useState<Recipient[]>([
    { id: "awa", name: "Awa Dossou", email: "awa@atelier-lagune.example", role: "signer" },
    { id: "koffi", name: "Koffi Mensah", email: "koffi@studio-nord.example", role: "signer" },
    { id: "ines", name: "Inès Agbo", email: "ines@atelier-lagune.example", role: "approver" },
    { id: "compta", name: "Comptabilité", email: "compta@atelier-lagune.example", role: "cc" },
  ]);
  const [sequential, setSequential] = React.useState(true);
  return (
    <div className="w-full max-w-[760px]">
      <RecipientsEditor recipients={recipients} onChange={setRecipients} sequential={sequential} onSequentialChange={setSequential} />
    </div>
  );
}
