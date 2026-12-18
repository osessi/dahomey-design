"use client";

/**
 * Magnet chips demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { MagnetChips } from "@/registry/dahomey/knowns/magnet-chips/magnet-chips";

export default function Demo() {
  return (
    <div className="w-[560px]">
      <MagnetChips
        placeholder="Demandez ce que vous voulez"
        label="Message"
        suggestions={[
          { id: "resume", label: "Résumer cette discussion", prompt: "Résume cette discussion en trois lignes." },
          { id: "reponse", label: "Rédiger une réponse" },
          { id: "taches", label: "Lister les actions" },
          { id: "traduire", label: "Traduire en anglais" },
        ]}
        onSubmit={() => {}}
      />
    </div>
  );
}
