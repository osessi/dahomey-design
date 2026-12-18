"use client";

/**
 * Image Viewer, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import { ImageViewer, ImageViewerVariant, ThumbnailPosition } from "../blocks/ImageViewerBlock";

export default function ImageViewerDemo({
  variant = "inner-zoom",
  thumbnailPosition = "left",
  defaultImage,
  zoomLevel,
}: {
  variant?: ImageViewerVariant;
  thumbnailPosition?: ThumbnailPosition;
  defaultImage?: number;
  zoomLevel?: number;
}) {
  return (
    <ImageViewer
      variant={variant}
      thumbnailPosition={thumbnailPosition}
      defaultImage={defaultImage}
      zoomLevel={zoomLevel}
    />
  );
}
