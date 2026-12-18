"use client";

import { useState } from "react";
import { ClarifyChoice } from "@/components/ui/knowns/clarify-choice/clarify-choice";

export default function Demo() {
  const [pick, setPick] = useState<string | null>(null);
  return (
    <div className="w-[620px]">
      <ClarifyChoice
        question="Deux clients s'appellent « Atlantique ». Avec lequel est l'appel ?"
        options={[
          { id: "fret", label: "Atlantique Fret", detail: "Cotonou, Bénin · Koffi Mensah", meta: "128 400 € par an" },
          { id: "dentaire", label: "Atlantique Dentaire", detail: "Lomé, Togo · Aïcha Bello", meta: "18 600 € par an" },
        ]}
        value={pick}
        onChoose={(id) => setPick(id)}
        onChange={() => setPick(null)}
        other={{ label: "Autre chose", placeholder: "Précisez le client", onSubmit: () => {} }}
        pickedLabel={(o) => `Vous avez choisi ${o.label}.`}
      />
    </div>
  );
}
