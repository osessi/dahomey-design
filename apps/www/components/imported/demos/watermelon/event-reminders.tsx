"use client";

/**
 * Event Reminders (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { EventReminders } from "@/registry/dahomey/watermelon/event-reminders";
import type { Reminder, ReminderType } from "@/registry/dahomey/watermelon/event-reminders";

const PRESET_DATA: Reminder[] = [
  {
    id: '1',
    type: 'Notification' as ReminderType,
    value: 10,
    unit: 'minutes',
  },
  {
    id: '2',
    type: 'Email' as ReminderType,
    value: 1,
    unit: 'hours',
  },
];

export default function EventRemindersDemo() {
  const handleUpdate = (updatedReminders: Reminder[]) => {
    console.log('Reminders Updated:', updatedReminders);
  };

  return (
    <div className="w-full">
      <EventReminders
        title="Credit Card Payment"
        date="October 24, 2025"
        initialReminders={PRESET_DATA}
        onUpdate={handleUpdate}
      />
    </div>
  );
}