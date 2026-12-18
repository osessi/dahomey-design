"use client";

/**
 * Tool beam demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Database, FileText, Globe, Mail, MessageSquare, SquareTerminal } from "lucide-react";
import { ToolBeam } from "@/registry/dahomey/knowns/illustrations/tool-beam";

export default function Demo() {
  return (
    <div className="w-[640px] rounded-xl bg-card p-6">
      <ToolBeam
        left={[
          { name: "Messagerie", icon: <Mail /> },
          { name: "Documents", icon: <FileText /> },
          { name: "Web", icon: <Globe /> },
        ]}
        right={[
          { name: "Discussion", icon: <MessageSquare /> },
          { name: "Base de données", icon: <Database /> },
          { name: "Terminal", icon: <SquareTerminal /> },
        ]}
        hubLabel="Votre application"
        caption="6 outils connectés"
      />
    </div>
  );
}
