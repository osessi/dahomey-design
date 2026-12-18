/**
 * Image Card, from Neumorphism UI (https://neumorphism-ui.andongmin.com).
 * Copyright (c) 2026 andongmin94. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import * as React from "react";

import { cn } from "./lib/utils";

interface ImageCardProps extends React.ComponentProps<"figure"> {
  src: string;
  alt: string;
  caption?: React.ReactNode;
  imageClassName?: string;
}

function ImageCard({
  src,
  alt,
  caption,
  children,
  imageClassName,
  className,
  ...props
}: ImageCardProps) {
  return (
    <figure
      data-slot="image-card"
      className={cn(
        "w-full max-w-sm overflow-hidden rounded-[var(--neu-radius-surface)] border border-transparent bg-[var(--neu-surface)] text-[var(--foreground)] [box-shadow:var(--neu-shadow-raised-sm)]",
        className,
      )}
      {...props}
    >
      <img
        data-slot="image-card-image"
        src={src}
        alt={alt}
        className={cn("aspect-[4/3] w-full object-cover", imageClassName)}
      />
      {children}
      {caption !== undefined ? (
        <figcaption
          data-slot="image-card-caption"
          className="border-t border-[var(--border)] bg-[var(--neu-surface)] px-4 py-3 text-sm leading-relaxed"
        >
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export { ImageCard };
export type { ImageCardProps };
