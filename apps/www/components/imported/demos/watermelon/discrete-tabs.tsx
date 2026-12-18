"use client";

/**
 * Discrete Tabs (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { DiscreteTabs } from "@/registry/dahomey/watermelon/discrete-tabs";
import { Bell as FaBell } from "lucide-react";
import { CalendarDays as HiCalendarDays } from "lucide-react";
import { Mail as MdMailOutline } from "lucide-react"; 



const tabs = [
  {
    id: 'mail',
    icon: <MdMailOutline size={24} />,
    label: 'Inbox',
    activeColor: 'text-primary',
  },
  {
    id: 'planner',
    icon: <HiCalendarDays size={24} />,
    label: 'Planner',
    activeColor: 'text-primary',
  },
  {
    id: 'mail2',
    icon: <FaBell size={24} />,
    label: 'Alerts',
    activeColor: 'text-destructive',
  },
];

function DiscreteTabsDemo() {
  return (
    <div className="flex flex-col items-center justify-center gap-10 bg-transparent p-10">
      <DiscreteTabs tabs={tabs} defaultTab="mail" />
    </div>
  );
}

export default DiscreteTabsDemo;
