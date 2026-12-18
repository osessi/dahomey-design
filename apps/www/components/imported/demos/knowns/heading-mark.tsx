"use client";

/**
 * Heading Mark demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Database, FileText, Mail, MessageSquare } from "lucide-react";
import { HeadingMarkGroup } from "@/registry/dahomey/knowns/heading-mark";

export default function Demo() {
  return (
    <h2 className="w-[640px] text-center text-[40px] leading-tight font-semibold tracking-[-0.03em]">
      Branché sur{" "}
      <HeadingMarkGroup
        marks={[
          { icon: <Mail />, label: "Messagerie" },
          { icon: <MessageSquare />, label: "Discussion" },
          { icon: <FileText />, label: "Documents" },
          { icon: <Database />, label: "Base de données" },
        ]}
      />{" "}
      et le reste de vos outils.
    </h2>
  );
}
