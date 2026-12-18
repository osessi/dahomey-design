"use client";

import { FileText, Mail, MessageSquare } from "lucide-react";
import { useState } from "react";
import { ChatComposer } from "@/components/ui/knowns/chat-composer/chat-composer";

export default function Demo() {
  const [files, setFiles] = useState([
    { id: "f1", name: "tarifs-2026.pdf", kind: "file" as const, size: 184_000 },
    { id: "f2", name: "entretiens.csv", kind: "file" as const, size: 42_000 },
  ]);
  return (
    <div className="w-[620px]">
      <ChatComposer
        placeholder="Demandez ce que vous voulez…"
        defaultValue="Résume les entretiens et propose trois pistes contre la résiliation."
        onSubmit={() => {}}
        models={[
          { id: "rapide", name: "Rapide", detail: "Réponses courtes, en direct" },
          { id: "approfondi", name: "Approfondi", detail: "Raisonne plus longtemps" },
        ]}
        defaultModel="approfondi"
        attachments={files}
        onAttachmentsChange={(next) => setFiles(next as typeof files)}
        onAttach={() => {}}
        apps={[
          { id: "chat", name: "Discussion", icon: <MessageSquare /> },
          { id: "mail", name: "Messagerie", icon: <Mail /> },
          { id: "docs", name: "Documents", icon: <FileText /> },
        ]}
        folders={["dahomey/boutique", "dahomey/site"]}
        defaultFolder="dahomey/boutique"
      />
    </div>
  );
}
