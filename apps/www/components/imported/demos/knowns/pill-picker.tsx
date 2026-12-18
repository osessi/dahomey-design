"use client";

/**
 * Pill Picker demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { PillPicker } from "@/registry/dahomey/knowns/pill-picker";

const statuses = [
  { value: "todo", label: "À faire" },
  { value: "doing", label: "En cours" },
  { value: "review", label: "En revue" },
  { value: "done", label: "Terminé" },
];
const priorities = [
  { value: "low", label: "Basse" },
  { value: "medium", label: "Moyenne" },
  { value: "high", label: "Haute" },
];
const people = [
  { value: "koffi", label: "Koffi Mensah" },
  { value: "aicha", label: "Aïcha Bello" },
  { value: "nadia", label: "Nadia Houngbo" },
];
const labels = [
  { value: "bug", label: "Anomalie" },
  { value: "design", label: "Conception" },
  { value: "docs", label: "Documentation" },
];

export default function Demo() {
  const [status, setStatus] = useState<string[]>(["doing"]);
  const [priority, setPriority] = useState<string[]>(["high"]);
  const [assignee, setAssignee] = useState<string[]>(["aicha"]);
  const [chosen, setChosen] = useState<string[]>(["bug"]);
  const [due, setDue] = useState<Date | null>(new Date(2026, 11, 12));
  return (
    <div className="flex w-[560px] flex-wrap gap-2">
      <PillPicker label="Statut" options={statuses} value={status} onChange={setStatus} />
      <PillPicker label="Priorité" options={priorities} value={priority} onChange={setPriority} />
      <PillPicker label="Responsable" options={people} value={assignee} onChange={setAssignee} emptyText="Responsable" />
      <PillPicker label="Étiquettes" multiple options={labels} value={chosen} onChange={setChosen} />
      <PillPicker kind="date" label="Échéance" value={due} onChange={setDue} lateIsWarning />
    </div>
  );
}
