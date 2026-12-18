"use client";

/**
 * Mobile composer, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import { MobileComposer } from "../elements/mobile-composer";

const ACTIONS = ["Résumer", "Expliquer le code", "Écrire des tests", "Trouver un bogue"];

export function MobileComposerDemo() {
  const [value, setValue] = useState("");
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  return (
    <MobileComposer
      value={value}
      keyboardOpen={keyboardOpen}
      running={false}
      actions={ACTIONS}
      onValueChange={setValue}
      onAction={(action) => setValue(action)}
      onAttach={() => undefined}
      onFocus={() => setKeyboardOpen(true)}
      onSend={() => {
        setValue("");
        setKeyboardOpen(false);
      }}
    />
  );
}
