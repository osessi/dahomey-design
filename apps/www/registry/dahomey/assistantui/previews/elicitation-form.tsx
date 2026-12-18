"use client";

/**
 * Elicitation form, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useEffect, useState } from "react";
import {
  ElicitationForm,
  type ElicitationField,
  type ElicitationState,
} from "../elements/elicitation-form";

const INITIAL_FIELDS: readonly ElicitationField[] = [
  {
    name: "repo",
    label: "Dépôt",
    value: "atlantique-fret/portail",
    kind: "text",
    required: true,
  },
  {
    name: "visibility",
    label: "Visibilité",
    value: "Privé",
    kind: "choice",
    options: ["Public", "Privé"],
  },
  { name: "notify", label: "Prévenir les abonnés", value: "true", kind: "toggle" },
];

export function ElicitationFormDemo() {
  const [state, setState] = useState<ElicitationState>("request");
  const [fields, setFields] = useState(INITIAL_FIELDS);

  useEffect(() => {
    if (state === "request") return;
    const id = setTimeout(() => setState("request"), 2400);
    return () => clearTimeout(id);
  }, [state]);

  return (
    <ElicitationForm
      server="depot-mcp"
      message="Confirmez où publier les notes de version avant que l'outil ne s'exécute."
      fields={fields}
      state={state}
      onFieldChange={(name, value) =>
        setFields((current) =>
          current.map((item) =>
            item.name === name ? { ...item, value } : item,
          ),
        )
      }
      onAccept={() => setState("accepted")}
      onDecline={() => setState("declined")}
    />
  );
}
