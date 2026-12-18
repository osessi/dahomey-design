"use client";

/**
 * Display heading demo, from Knowns UI (https://knowns-ui.com).
 * Copyright (c) 2026 Knowns Lab. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { Button } from "@/registry/dahomey/knowns/button";
import { DisplayIntro } from "@/registry/dahomey/knowns/blocks/marketing/display-heading";

export default function Demo() {
  return (
    <div className="w-[1100px] py-10">
      <DisplayIntro highlight="le groupe de discussion" lead="Échanges, trous et heures, au même endroit." actions={<Button size="lg">Planifier une semaine</Button>}>
        Des plannings sans le groupe de discussion.
      </DisplayIntro>
    </div>
  );
}
