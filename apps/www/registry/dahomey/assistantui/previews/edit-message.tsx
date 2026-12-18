"use client";

/**
 * Edit a sent message, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { EditMessage } from "../elements/edit-message";

const ORIGINAL = "Explique comment la zone de saisie garde son brouillon.";

export function EditMessageDemo() {
  const [value, setValue] = useState(ORIGINAL);
  const [editing, setEditing] = useState(true);

  return (
    <EditMessage
      value={value}
      discardedReplies={3}
      editing={editing}
      onValueChange={setValue}
      onStartEdit={() => setEditing(true)}
      onCancel={() => {
        setValue(ORIGINAL);
        setEditing(false);
      }}
      onSave={() => setEditing(false)}
    />
  );
}
