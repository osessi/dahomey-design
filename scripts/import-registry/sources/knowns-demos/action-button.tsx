"use client";

import { Play, Rocket } from "lucide-react";
import { ActionButton } from "@/components/ui/knowns/action-button/action-button";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function Demo() {
  return (
    <div className="flex items-center gap-3">
      <ActionButton icon={<Play />} workingLabel="48 évaluations en cours" doneLabel="48 réussies" onAction={() => wait(1800)}>
        Lancer les évaluations
      </ActionButton>
      <ActionButton icon={<Rocket />} workingLabel="Déploiement" doneLabel="Déployé" onAction={() => wait(1400)}>
        Déployer
      </ActionButton>
    </div>
  );
}
