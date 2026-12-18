"use client";

/**
 * Recurring Jobs Calendar demo, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { RecurringJobsCalendar } from "@/registry/dahomey/reactframe/recurring-jobs-calendar/recurring-jobs-calendar";

export default function Demo() {
  return (
    <div className="w-full overflow-hidden" style={{ maxHeight: 648 }}>
      <RecurringJobsCalendar />
    </div>
  );
}
