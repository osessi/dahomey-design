"use client";

/**
 * Design Folder Cards, from Avara UI (https://avaraui.com).
 * Copyright (c) 2026 AlgorizeTech. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import React from "react";
import { DesignFolderScene, FAN_CARDS, useFolderFan } from "./DesignFolderScene";

const DEFAULT_IMAGES = [
  "/demo-media/render-stool.webp",
  "/demo-media/render-envelope.webp",
  "/demo-media/render-cowrie.webp",
  "/demo-media/render-fa-sign.webp",
  "/demo-media/render-camera.webp",
  "/demo-media/render-laptop.webp",
  "/demo-media/render-bot-cube.webp",
  "/demo-media/render-watch.webp",
];

export interface DesignFolderCardsProps {
  color?: string;
  className?: string;
  /** Image URLs for the cards, in the order they come out. Fewer than eight repeat from the start. */
  images?: string[];
  /**
   * The element used for the images. Defaults to a plain `img`, so this
   * component works in any React app. In Next.js, pass `next/image` with
   * `fill`-compatible props via a small wrapper if you want its optimisation.
   */
  imageComponent?: React.ElementType;
}

/**
 * The Design components folder with a photo on each card instead of a component
 * preview: the same eight cards spring out of the folder when it scrolls into
 * view, retract and return one at a time, and lift under the pointer.
 */
export function DesignFolderCards({
  color,
  className,
  images = DEFAULT_IMAGES,
  imageComponent: Img = "img",
}: DesignFolderCardsProps) {
  const { stageRef, cardMotion } = useFolderFan();

  return (
    <DesignFolderScene color={color} className={className} stageRef={stageRef}>
      {FAN_CARDS.map((_, i) => (
        <div
          key={i}
          {...cardMotion(i)}
          className="absolute overflow-hidden rounded-xl bg-card"
        >
          <Img
            src={images[i % images.length]}
            alt=""
            draggable={false}
            className="size-full object-cover"
          />
        </div>
      ))}
    </DesignFolderScene>
  );
}

export default DesignFolderCards;
