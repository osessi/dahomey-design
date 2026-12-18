"use client";

/**
 * Newsletter demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Newsletter } from "@/registry/dahomey/knowns/blocks/marketing/newsletter";

export default function Demo() {
  return (
    <div className="w-[1100px]">
      <Newsletter title="Les notes de fin de mois" text="Ce qui a changé, et une astuce pour clôturer plus vite." variant="card" submitLabel="S'abonner" placeholder="vous@exemple.com" meta="Un mardi sur deux" onSubscribe={async () => undefined} />
    </div>
  );
}
