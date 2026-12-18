"use client";

/**
 * Testimonial Notifications demo, from uibrik (https://uibrik.com).
 * Copyright (c) 2026 uibrik. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { TestimonialNotifications } from "@/registry/dahomey/uibrik/testimonial-notifications/testimonial-notifications";

const items = [
  {
    id: "hannah",
    name: "Habiba Codjo",
    role: "Head of Design, Nokoué",
    avatar: "/demo-media/avatars/bot-monitor.webp",
    hue: 25,
    message: "We swapped our whole marketing site over in a sprint. Conversions went up and nobody had to fight the CSS.",
  },
  {
    id: "tobi",
    name: "Tobias Adjovi",
    role: "Engineer, Ifè",
    avatar: "/demo-media/avatars/bot-capsule.webp",
    hue: 155,
    message: "The motion feels native. Interrupt anything and it just keeps going.",
  },
  // …3 more
];

export default function Preview() {
  return (
    <>
    <TestimonialNotifications
      autoplay
      interval={3200}
      expandOn="hover"
      depth={2}
      maxHeight={400}
      items={items}
      defaultExpanded={false}
    />
    </>
  );
}
