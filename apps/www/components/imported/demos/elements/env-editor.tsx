"use client";

/**
 * Env Editor demo, from Elements (https://www.tryelements.dev).
 * Copyright (c) 2025 Crafter Station. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";

import { EnvEditor } from "@/registry/dahomey/elements/env-editor";

const initialEnvVars = [
  { key: "DATABASE_URL", value: "postgresql://localhost:5432/mydb" },
  { key: "API_KEY", value: "sk_live_abc123xyz" },
  { key: "NODE_ENV", value: "development" },
];

export default function EnvEditorDemo() {
  const [envVars, setEnvVars] = useState(initialEnvVars);

  return (
    <div className="w-full max-w-2xl p-4">
      <EnvEditor value={envVars} onChange={setEnvVars} masked />
    </div>
  );
}
