"use client";

/**
 * Thinking state demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ThinkingState } from "@/registry/dahomey/knowns/thinking-state/thinking-state";

export default function Demo() {
  return (
    <div className="w-[560px]">
      <ThinkingState
        status="thinking"
        startedAt={Date.now() - 6_400}
        steps={[
          { id: "1", kind: "think", title: "Ce qu'il faut comparer", status: "done" },
          { id: "2", kind: "search", title: "Recherche de repères sur la résiliation", status: "done", sources: [{ title: "Repères de résiliation SaaS", url: "#" }, { title: "Étude annuelle 2026", url: "#" }] },
          { id: "3", kind: "tool", tool: "Base SQL", title: "Interrogation de la base" },
        ]}
        reasoning="Les départs se concentrent juste après la première facture. Je compare les cohortes de septembre et d'octobre pour voir si la relance d'usage change quelque chose…"
      />
    </div>
  );
}
