"use client";

/**
 * Package Tracker demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { PackageTracker } from "@/registry/dahomey/uibrik/package-tracker/package-tracker";

const stops = [
  {
    title: "Picked up",
    place: "Oakland warehouse",
    time: "07:12",
    scans: [
      { time: "06:48", text: "Label scanned, 1.4 kg" },
      { time: "07:12", text: "Loaded onto trailer 22" },
    ],
  },
  {
    title: "At sort hub",
    place: "Hayward, CA",
    time: "09:40",
    scans: [
      { time: "09:31", text: "Arrived at sort hub" },
      { time: "09:40", text: "Sorted to route SM-14" },
    ],
  },
  // …3 more
];

const driver = {
  name: "Marius Hessou",
  rating: 4.9,
  vehicle: "Electric van",
  plate: "7KTR482",
  avatar: "/demo-media/avatars/bot-monitor.webp",
  phone: "+15550142",
};

const quickReplies = ["Leave it at the door", "I'm home", "Please ring the bell"];

export default function Preview() {
  return (
    <>
    <PackageTracker
      live
      defaultStop={0}
      loop
      legSeconds={3.2}
      hour24={false}
      color="var(--brand-2)"
      width={860}
      stops={stops}
      order="Order #4821"
      carrier="Atlantique Fret"
      leftAt="Left at front door"
      driver={driver}
      parcel={{ weight: "1.4 kg", items: 2, signature: false }}
      quickReplies={quickReplies}
      onArrive={(index) => {}}
    />
    </>
  );
}
