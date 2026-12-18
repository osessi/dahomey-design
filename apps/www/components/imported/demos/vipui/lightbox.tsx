"use client";

/**
 * Visionneuse d'images demo, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { CarouselSlide } from "@/registry/dahomey/vipui/ui/carousel";
import {
  Lightbox,
  LightboxContent,
  LightboxImage,
  LightboxTrigger,
} from "@/registry/dahomey/vipui/ui/lightbox";
import { photos } from "./photo-art";

function LightboxDemo() {
  return (
    <Lightbox>
      <div className="grid w-full max-w-lg grid-cols-3 gap-3">
        {photos.map((photo, index) => (
          <LightboxTrigger
            key={photo.id}
            index={index}
            aria-label={`Open ${photo.name}`}
            className="aspect-[4/3] bg-cover bg-center"
            style={{ backgroundImage: `url("${photo.src}")` }}
          />
        ))}
      </div>
      <LightboxContent>
        {photos.map((photo) => (
          <CarouselSlide key={photo.id}>
            <LightboxImage
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
            />
          </CarouselSlide>
        ))}
      </LightboxContent>
    </Lightbox>
  );
}

export default function TitledPreview() {
  return (
    <>
      <h2 className="sr-only">Visionneuse d'images</h2>
      <LightboxDemo />
    </>
  );
}
