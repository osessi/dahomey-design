"use client";

/**
 * Photo Stack demo, from SmoothUI (https://smoothui.dev).
 * Copyright (c) 2024 Eduardo Calvo. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import PhotoStack, {
  type PhotoStackPhoto,
} from "@/registry/dahomey/smoothui/photo-stack";

import { castAnimals, castPeople } from "@/registry/dahomey/smoothui/lib/smoothui-data/cast";

const photos: PhotoStackPhoto[] = [
  castPeople[0],
  castPeople[3],
  castPeople[13],
  ...castAnimals.slice(0, 1),
].map((image) => ({
  alt: image.alt,
  id: image.id,
  name: image.name,
  role: image.role,
  src: `${image.src}?tr=w-640,h-800,f-auto`,
}));

export default function PhotoStackDemo() {
  return (
    <div className="flex min-h-80 items-center justify-center py-6">
      <PhotoStack photos={photos} />
    </div>
  );
}
