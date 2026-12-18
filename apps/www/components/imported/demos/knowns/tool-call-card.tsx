"use client";

/**
 * Tool call card demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { ToolCallCard, ToolCallGroup } from "@/registry/dahomey/knowns/tool-call-card/tool-call-card";
import type { Span } from "@/registry/dahomey/knowns/lib/types";
import { TEAM } from "./_kit";

const now = Date.now();
const spans: Span[] = [
  { id: "c1", from: "recherche", to: "web", startedAt: now - 9200, endedAt: now - 7900, outcome: "success", summary: "étude résiliation SaaS mois 2", input: { query: "résiliation SaaS mois 2", limit: 8 }, output: { results: 8, kept: 3 } },
  { id: "c2", from: "analyse", to: "sql", startedAt: now - 7600, endedAt: now - 2600, outcome: "failure", summary: "select cohorte, mois, count(*)", input: { sql: "select cohorte, mois, count(*) from resiliations group by 1, 2" }, error: "Délai dépassé après 5 s : la table n'a pas d'index sur « mois »." },
  { id: "c3", from: "redaction", to: "docs", startedAt: now - 2100, endedAt: now - 900, outcome: "success", summary: "Créer note-resiliation.md", input: { path: "notes/note-resiliation.md" }, output: { words: 640 } },
];

export default function Demo() {
  return (
    <div className="grid w-[560px] gap-4">
      <ToolCallGroup spans={spans} actors={TEAM} now={now} />
      <ToolCallCard variant="card" span={spans[0]} actors={TEAM} now={now} />
    </div>
  );
}
