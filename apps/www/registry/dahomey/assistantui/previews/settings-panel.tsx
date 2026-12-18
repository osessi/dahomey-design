"use client";

/**
 * Settings, from assistant-ui (https://www.assistant-ui.com).
 * Copyright (c) 2026 AgentbaseAI Inc. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useState } from "react";
import {
  SettingsPanel,
  type SettingToggle,
} from "../elements/settings-panel";

const MODELS = ["Grand", "Moyen", "Léger"] as const;

const INITIAL: readonly SettingToggle[] = [
  {
    key: "tools",
    label: "Outils",
    detail: "Laisser le modèle appeler vos outils",
    on: true,
  },
  {
    key: "memory",
    label: "Mémoire",
    detail: "Retenir des faits d'un fil à l'autre",
    on: false,
  },
];

export function SettingsPanelDemo() {
  const [model, setModel] = useState("Moyen");
  const [systemPrompt, setSystemPrompt] = useState(
    "Tu es un assistant technique soigneux. Préfère les conventions du dépôt aux tiennes.",
  );
  const [temperature, setTemperature] = useState(0.7);
  const [toggles, setToggles] = useState(INITIAL);

  return (
    <SettingsPanel
      model={model}
      models={MODELS}
      systemPrompt={systemPrompt}
      temperature={temperature}
      toggles={toggles}
      onModelChange={setModel}
      onSystemPromptChange={setSystemPrompt}
      onTemperatureChange={setTemperature}
      onToggle={(key) =>
        setToggles((current) =>
          current.map((toggle) =>
            toggle.key === key ? { ...toggle, on: !toggle.on } : toggle,
          ),
        )
      }
    />
  );
}
