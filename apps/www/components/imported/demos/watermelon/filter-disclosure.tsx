"use client";

/**
 * Filter Disclosure (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { FilterDisclosure } from "@/registry/dahomey/watermelon/filter-disclosure";
import { Bell as FaBell, ListChecks as FaTasks } from "lucide-react";
import { Calendar as IoCalendar } from "lucide-react";
import { Users as BsFillPeopleFill, Pin as BsPinFill } from "lucide-react";
import { ChartScatter as RiBubbleChartFill } from "lucide-react";

function FilterDisclosureDemo() {
    const items = [
        { id: "tasks", label: "Tasks", icon: FaTasks },
        { id: "events", label: "Events", icon: IoCalendar },
        { id: "reminders", label: "Reminders", icon: FaBell },
        { id: "appointments", label: "Appointment", icon: BsPinFill },
        { id: "meetings", label: "Mettings", icon: BsFillPeopleFill },
        { id: "celebrations", label: "Celebrations", icon: RiBubbleChartFill },
    ];

    return (
        <div className="flex items-center justify-center">
            <FilterDisclosure
                items={items}
            />
        </div>
    );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="filter-disclosure">
      <FilterDisclosureDemo />
    </ScopedLayoutGroup>
  );
}
