"use client";

import { MagnetChips } from "@/components/ui/knowns/magnet-chips/magnet-chips";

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
