"use client";

/**
 * Agenda de la semaine demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TeamCalendar } from "@/registry/dahomey/vipui/blocks/calendar-01/team-calendar";

export default function Demo() {
  return (
    <div className="h-[820px] w-[1280px] overflow-hidden bg-background">
      <TeamCalendar />
    </div>
  );
}
