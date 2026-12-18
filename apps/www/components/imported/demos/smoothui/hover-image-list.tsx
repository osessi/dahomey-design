"use client";

/**
 * Hover Image List demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import HoverImageList from "@/registry/dahomey/smoothui/hover-image-list";

import { castPeople } from "@/registry/dahomey/smoothui/lib/smoothui-data/cast";

const items = castPeople.slice(0, 4).map((image, index) => ({
  alt: image.alt,
  href: "#",
  id: image.id,
  image: `${image.src}?tr=w-640,h-480,f-auto`,
  meta: image.role,
  title: `${String(index + 1).padStart(2, "0")} — ${image.name}`,
}));

export default function HoverImageListDemo() {
  return (
    <div className="mx-auto w-full max-w-xl px-4 py-8">
      <HoverImageList imageSize={220} items={items} />
    </div>
  );
}
