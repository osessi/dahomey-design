"use client";

import { useState } from "react";
import { Input } from "@/components/ui/knowns/input";
import { RadioGroup } from "@/components/ui/knowns/radio-group";
import { Switch } from "@/components/ui/knowns/switch";
import { SetupWizard } from "@/components/ui/knowns/blocks/setup/setup-wizard";

export default function Demo() {
  const [key, setKey] = useState("dh_live_7Qx2…9f4a");
  return (
    <div className="w-[560px]">
      <SetupWizard
        aria-label="Connecter votre agent"
        finishLabel="Connecter l'agent"
        steps={[
          {
            id: "cle",
            title: "Ajouter votre clé d'API",
            validate: () => (key.length > 8 ? null : "Ce n'est pas une clé valide."),
            children: (
              <label className="grid gap-1.5 text-sm">
                Clé d'API
                <Input value={key} onChange={(e) => setKey(e.target.value)} />
              </label>
            ),
          },
          {
            id: "modele",
            title: "Choisir un modèle",
            children: (
              <RadioGroup
                defaultValue="rapide"
                aria-label="Modèle"
                variant="card"
                options={[
                  { value: "rapide", label: "Rapide", description: "Réponses courtes, en direct" },
                  { value: "approfondi", label: "Approfondi", description: "Raisonne plus longtemps" },
                ]}
              />
            ),
          },
          { id: "alertes", title: "Alertes d'échec", optional: true, children: <Switch defaultChecked label="M'écrire quand une exécution échoue" /> },
        ]}
        review={{ title: "Vérifier", children: <p className="text-sm text-muted-foreground">Clé ajoutée, modèle Rapide, alertes activées.</p> }}
        onFinish={() => {}}
        success={{ title: "Agent connecté" }}
      />
    </div>
  );
}
