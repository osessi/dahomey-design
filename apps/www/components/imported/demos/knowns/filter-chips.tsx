"use client";

/**
 * Filter Chips demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { FilterChips, type FilterField, type FilterQuery } from "@/registry/dahomey/knowns/filter-chips";

const fields: FilterField[] = [
  { id: "status", label: "Statut", multiple: false, options: [{ value: "todo", label: "À faire" }, { value: "doing", label: "En cours" }, { value: "done", label: "Terminé" }] },
  { id: "priority", label: "Priorité", type: "ordinal", options: [{ value: "low", label: "Basse" }, { value: "medium", label: "Moyenne" }, { value: "high", label: "Haute" }] },
  { id: "label", label: "Étiquette", type: "multi", plural: "étiquettes", options: [{ value: "bug", label: "Anomalie" }, { value: "design", label: "Conception" }, { value: "docs", label: "Documentation" }] },
  { id: "updated", label: "Mis à jour", type: "date" },
];

export default function Demo() {
  const [query, setQuery] = useState<FilterQuery>({
    match: "all",
    conditions: [
      { field: "status", op: "is", values: ["doing"] },
      { field: "label", op: "has_any", values: ["bug", "design"] },
    ],
  });
  return (
    <div className="w-[640px]">
      <FilterChips fields={fields} value={query} onChange={setQuery} addLabel="Filtrer" />
    </div>
  );
}
