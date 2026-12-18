"use client";

/**
 * Image Viewer Morphing, from beUI (https://beui.dev).
 * Copyright (c) 2026 Saurabh Chauhan. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import {
  ImageViewer,
  ImageViewerGallery,
  ImageViewerThumbnail,
  ImageViewerContent,
  ImageViewerCounter,
  ImageViewerClose,
  ImageViewerPrevious,
  ImageViewerCaption,
  ImageViewerNext,
} from "../../motion/morphing-lightbox";

const images = [
  {
    id: "architecture",
    src: "/demo-media/render-plant.webp",
    alt: "Sculptural architecture",
    width: 1600,
    height: 2000,
    caption: "01 / Form and light",
  },
  {
    id: "landscape",
    src: "/demo-media/render-bulb.webp",
    alt: "Open landscape",
    width: 1600,
    height: 2000,
    caption: "02 / A little room to breathe",
  },
  {
    id: "workspace",
    src: "/demo-media/render-mask.webp",
    alt: "Light-filled workspace",
    width: 1600,
    height: 2000,
    caption: "03 / Places to make things",
  },
];

export function MorphingLightboxPreview() {
  return (
    <div className="w-full max-w-xl">
      <div className="mb-5 flex items-end justify-between gap-3">
        <div>
          <p className="mb-1 text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            Collected moments
          </p>
          <h3 className="text-lg font-medium tracking-tight">
            Look a little closer.
          </h3>
        </div>
        <span className="text-xs text-muted-foreground">3 photographs</span>
      </div>
      <ImageViewer images={images} label="Collected photographs">
        <ImageViewerGallery className="grid-cols-3 gap-2 sm:gap-3">
          {images.map((image) => (
            <ImageViewerThumbnail key={image.id} imageId={image.id} />
          ))}
        </ImageViewerGallery>
        <ImageViewerContent
          header={
            <>
              <ImageViewerCounter />
              <ImageViewerClose />
            </>
          }
        >
          <ImageViewerPrevious />
          <ImageViewerCaption />
          <ImageViewerNext />
        </ImageViewerContent>
      </ImageViewer>
      <p className="mt-4 text-xs text-muted-foreground">
        Open a photograph. Swipe or use the arrows to explore.
      </p>
    </div>
  );
}
