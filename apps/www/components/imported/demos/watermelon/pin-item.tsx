"use client";

/**
 * Pin Item (base) demo, from Watermelon UI (https://ui.watermelon.sh).
 * Copyright (c) 2025-present Watermelon Contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PinItemComponent } from "@/registry/dahomey/watermelon/pin-item";
import { Utensils as IoFastFood } from "lucide-react";
import { PlugZap as FaChargingStation, Pill as FaPills, Sailboat as FaSailboat, Utensils as FaUtensils } from "lucide-react";

const items = [
  {
    id: 1,
    name: 'Harbor Bay Marina',
    type: 'Marina',
    status: 'Closes 7:00 PM',
    icon: IoFastFood,
    pinned: false,
  },
  {
    id: 2,
    name: 'Mocha Brew',
    type: 'Cafe',
    status: 'Closes 9:00 PM',
    icon: FaSailboat,
    pinned: false,
  },
  {
    id: 3,
    name: 'Olive Bistro',
    type: 'Restaurant',
    status: 'Closes 11:00 PM',
    icon: FaUtensils,
    pinned: false,
  },
  {
    id: 4,
    name: 'GreenVolt Hub',
    type: 'EV Charger',
    status: 'Open 24 hours',
    icon: FaChargingStation,
    pinned: false,
  },
  {
    id: 5,
    name: 'CarePlus Pharmacy',
    type: 'Pharmacy',
    status: 'Open 24 hours',
    icon: FaPills,
    pinned: false,
  },
];

function PinItemDemo() {
  return (
    <div className="flex items-center justify-center">
      <PinItemComponent items={items} />
    </div>
  );
}

import { LayoutGroup as ScopedLayoutGroup } from "motion/react";

export default function ScopedPreview() {
  return (
    <ScopedLayoutGroup id="pin-item">
      <PinItemDemo />
    </ScopedLayoutGroup>
  );
}
