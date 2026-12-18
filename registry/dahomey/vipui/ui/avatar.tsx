"use client";

/**
 * Avatar, from vip/ui (https://vip-ui.dev).
 * Copyright (c) 2026 vip/ui contributors. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { User as UserIcon } from "lucide-react";
import { type ComponentProps, useState } from "react";
import { tv, type VariantProps } from "../kit/tv";
import { cn } from "./utils";

const avatarStyles = tv({
  base: "inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-accent font-semibold leading-none text-accent-foreground ring-1 ring-border/70 select-none *:col-start-1 *:row-start-1 forced-colors:border",
  variants: {
    size: {
      xs: "size-6 text-[0.5625rem]",
      sm: "size-8 text-[0.6875rem]",
      md: "size-10 text-xs",
      lg: "size-12 text-sm",
      xl: "size-16 text-lg",
    },
  },
  defaultVariants: { size: "md" },
});

export interface AvatarProps extends ComponentProps<"span"> {
  name: string;
  src?: string;
  initials?: string;
  size?: NonNullable<VariantProps<typeof avatarStyles>["size"]>;
}

export function Avatar({
  name,
  src,
  initials,
  size = "md",
  className,
  ...props
}: AvatarProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | undefined>();
  const [failedSrc, setFailedSrc] = useState<string | undefined>();
  const showImage = Boolean(src && src !== failedSrc);
  const imageLoaded = showImage && src === loadedSrc;
  const fallback =
    initials ??
    name
      .trim()
      .split(/\s+/)
      .map((part) => part.match(/[\p{L}\p{N}]/u)?.[0])
      .filter(Boolean)
      .slice(0, 2)
      .join("")
      .toLocaleUpperCase();

  return (
    <span
      {...props}
      role="img"
      aria-label={name}
      data-slot="avatar"
      data-size={size}
      className={avatarStyles({ size, className })}
    >
      {!imageLoaded && (
        <span aria-hidden="true" data-slot="avatar-fallback">
          {fallback || <UserIcon size="1em" className="block size-[1.6em]" />}
        </span>
      )}
      {showImage && (
        // biome-ignore lint/performance/noImgElement: Keep the avatar usable outside Next.js.
        <img
          ref={(image) => {
            if (!image?.complete) return;
            if (image.naturalWidth > 0) setLoadedSrc(src);
            else setFailedSrc(src);
          }}
          src={src}
          alt=""
          data-slot="avatar-image"
          className="size-full object-cover"
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
        />
      )}
    </span>
  );
}

export function AvatarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: Avatars are not form controls.
    <div
      role="group"
      data-slot="avatar-group"
      className={cn(
        "flex flex-wrap items-center gap-y-1 -space-x-2 **:data-[slot=avatar]:ring-2 **:data-[slot=avatar]:ring-background",
        className,
      )}
      {...props}
    />
  );
}
