"use client";

/**
 * CSV import demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CsvImport } from "@/registry/dahomey/hairline/csv-import";
import "./_sounds";

import { stub } from "../stub";

const api = stub();

export default function Demo() {
  return (
    <div className="flex w-full flex-col items-center gap-4">
<CsvImport
  noun={{ one: "contact", many: "contacts" }}
  fields={[
    { key: "name", label: "Name", required: true },
    { key: "email", label: "Email", required: true, match: ["e-mail"] },
  ]}
  onImport={(rows, { signal }) => api.importContacts(rows, { signal })}
/>
    </div>
  );
}
