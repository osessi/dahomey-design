"use client";

/**
 * Permission grant, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import {
  PermissionGrant,
  type GrantScope,
} from "../elements/permission-grant";

const REACH = [
  "Lire et écrire les fichiers de l'espace de travail",
  "Lancer les commandes déjà approuvées",
  "Aucun accès au réseau",
];

export function PermissionGrantDemo() {
  const [scope, setScope] = useState<GrantScope | "pending">("pending");

  useEffect(() => {
    if (scope === "pending") return;
    const id = setTimeout(() => setScope("pending"), 2600);
    return () => clearTimeout(id);
  }, [scope]);

  return (
    <PermissionGrant
      capability="Accès aux fichiers"
      requester="fichiers-mcp"
      reach={REACH}
      scope={scope}
      onGrant={setScope}
    />
  );
}
