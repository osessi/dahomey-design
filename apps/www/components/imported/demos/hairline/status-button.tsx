"use client";

/**
 * Status button demo, from Hairline UI (https://hairlineui.com).
 * Copyright (c) 2026 Hairline UI. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

// Dahomey demo: a click saves for a moment, then succeeds.
import { useState } from "react";
import { StatusButton, type ActionStatus } from "@/registry/dahomey/hairline/status-button";
import "./_sounds";

export default function Demo() {
  const [status, setStatus] = useState<ActionStatus>("idle");
  return (
    <StatusButton
      status={status}
      labels={{ idle: "Enregistrer", pending: "Enregistrement", success: "Enregistré", error: "Réessayer" }}
      onClick={() => {
        setStatus("pending");
        setTimeout(() => setStatus("success"), 1100);
      }}
      onReset={() => setStatus("idle")}
    />
  );
}
