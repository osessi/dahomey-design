"use client";

/**
 * Action button demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Play, Rocket } from "lucide-react";
import { ActionButton } from "@/registry/dahomey/knowns/action-button/action-button";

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
