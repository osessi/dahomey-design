"use client";

/**
 * Image Box, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
/* eslint-disable @next/next/no-img-element -- Registry components work in any React app. */

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type ImageBoxLayout = "stacked" | "overlay" | "split";
export type ImageBoxTheme = "dark" | "light";

export interface ImageBoxProps extends Omit<React.ComponentPropsWithoutRef<"article">, "title"> {
  image?: string;
  imageAlt?: string;
  /** Small tag shown above the title, e.g. a category. */
  tag?: string;
  /** Mono detail on the right of the tag row, e.g. "6 min read". */
  meta?: string;
  title?: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  layout?: ImageBoxLayout;
  /** Image width / height. Ignored by the overlay layout, which uses the card's own ratio. */
  imageRatio?: number;
  /** Card width / height for the overlay layout. */
  overlayRatio?: number;
  /** How far the image drifts toward the pointer, in px. 0 turns it off. */
  parallax?: number;
  radius?: number;
  theme?: ImageBoxTheme;
}

function palette(theme: ImageBoxTheme, radius: number): React.CSSProperties & Record<`--${string}`, string> {
  const light = theme === "light";
  return {
    "--ib-surface": light ? "var(--surface-1)" : "var(--surface-1)",
    "--ib-line": light ? "var(--surface-3)" : "var(--surface-3)",
    "--ib-ink": light ? "var(--foreground)" : "var(--foreground)",
    "--ib-muted": light ? "var(--muted-foreground)" : "var(--muted-foreground)",
    "--ib-radius": `${radius}px`,
    color: "var(--ib-ink)",
    fontFamily: "inherit",
  };
}

export function ImageBox({
  image = "/demo-media/photos/ouidah-boutique.webp",
  imageAlt = "",
  tag = "Interiors",
  meta = "6 min read",
  title = "Notes on daylight",
  description = "How we plan an interior shoot around the sun: which rooms to start in, when to wait, and why we never fight a window.",
  href = "#",
  linkLabel = "Read story",
  layout = "stacked",
  imageRatio = 4 / 3,
  overlayRatio = 3 / 4,
  parallax = 8,
  radius = 18,
  theme: themeProp,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...props
}: ImageBoxProps) {
  const theme = useMode(themeProp);
  const mediaRef = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();

  // Pointer position in -1..1 is written to CSS variables, so the drift needs no re-render.
  const move = (event: React.PointerEvent<HTMLElement>) => {
    onPointerMove?.(event);
    const media = mediaRef.current;
    if (!media || !parallax || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    media.style.setProperty("--ib-x", (((event.clientX - rect.left) / rect.width) * 2 - 1).toFixed(3));
    media.style.setProperty("--ib-y", (((event.clientY - rect.top) / rect.height) * 2 - 1).toFixed(3));
  };
  const leave = (event: React.PointerEvent<HTMLElement>) => {
    onPointerLeave?.(event);
    mediaRef.current?.style.setProperty("--ib-x", "0");
    mediaRef.current?.style.setProperty("--ib-y", "0");
  };

  const overlay = layout === "overlay";
  const split = layout === "split";

  const media = (
    <div
      className={cn(
        "relative overflow-hidden bg-[var(--ib-line)]",
        overlay ? "absolute inset-0" : "rounded-[var(--ib-radius)]",
        split && "rounded-[calc(var(--ib-radius)-6px)]",
      )}
      style={overlay ? undefined : { aspectRatio: imageRatio }}
    >
      <div
        ref={mediaRef}
        className="absolute -inset-[var(--ib-bleed)] transition-transform duration-500 ease-out group-hover/ib:scale-[1.05] motion-reduce:transition-none"
        style={{
          ["--ib-bleed" as string]: `${parallax + 2}px`,
          transform: `translate3d(calc(var(--ib-x, 0) * ${-parallax}px), calc(var(--ib-y, 0) * ${-parallax}px), 0)`,
        }}
      >
        <img src={image} alt={imageAlt} draggable={false} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      </div>
      {overlay && <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/25 to-foreground/5 transition-opacity duration-500 group-hover/ib:opacity-95" />}
    </div>
  );

  const tagRow = (tag || meta) && (
    <div className={cn("flex items-center justify-between gap-3", overlay && "text-background")}>
      {tag && <span className={cn("rounded-full border px-2.5 py-1 text-[11px] leading-none", overlay ? "border-background/30 bg-foreground/20 " : "border-[var(--ib-line)]")}>{tag}</span>}
      {meta && <span className={cn("font-mono text-[10.5px]", overlay ? "text-background/70" : "text-[var(--ib-muted)]")}>{meta}</span>}
    </div>
  );

  // The title link stretches over the whole card (after:inset-0), so the card is one link for screen readers.
  const heading = (
    <h3 id={titleId} className={cn("text-[20px] leading-[1.2] font-medium tracking-[-0.015em]", overlay && "text-background")}>
      <a
        href={href}
        className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-out outline-none group-hover/ib:bg-[length:100%_1px] after:absolute after:inset-0 after:z-10 after:rounded-[var(--ib-radius)] focus-visible:after:ring-2 focus-visible:after:ring-[var(--ib-ink)] focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-transparent"
      >
        {title}
      </a>
    </h3>
  );

  const link = linkLabel && (
    <span aria-hidden="true" className={cn("inline-flex items-center gap-2 text-[13px] font-medium", overlay ? "text-background" : "text-[var(--ib-ink)]")}>
      {linkLabel}
      <span className={cn("flex size-6 items-center justify-center rounded-full transition-transform duration-300 ease-out group-hover/ib:translate-x-1", overlay ? "bg-surface-1 text-foreground" : "bg-[var(--ib-ink)] text-[var(--ib-surface)]")}>
        <ArrowRight size={13} />
      </span>
    </span>
  );

  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        "group/ib @container relative isolate w-full min-w-0",
        overlay && "overflow-hidden rounded-[var(--ib-radius)]",
        split && "rounded-[var(--ib-radius)] border border-[var(--ib-line)] bg-[var(--ib-surface)] p-2",
        className,
      )}
      style={{ ...palette(theme, radius), ...(overlay ? { aspectRatio: overlayRatio } : null), ...style }}
      onPointerMove={move}
      onPointerLeave={leave}
      {...props}
    >
      {overlay ? (
        <>
          {media}
          <div className="absolute inset-0 flex flex-col justify-between p-5">
            {tagRow}
            <div>
              {heading}
              {/* 0fr → 1fr grid rows: the description slides open on hover or keyboard focus without measuring it. */}
              <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-focus-within/ib:grid-rows-[1fr] group-hover/ib:grid-rows-[1fr] [@media(pointer:coarse)]:grid-rows-[1fr]">
                <div className="overflow-hidden">
                  {description && <p className="pt-2.5 text-[13px] leading-relaxed text-background/75">{description}</p>}
                  <div className="pt-4">{link}</div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className={cn("h-full", split ? "grid gap-2 @min-[520px]:grid-cols-[minmax(0,0.9fr)_minmax(0,1fr)]" : "flex flex-col")}>
          {media}
          <div className={cn("flex flex-1 flex-col", split ? "p-4 @min-[520px]:p-6" : "pt-4")}>
            {tagRow}
            <div className="mt-4">{heading}</div>
            {description && <p className="mt-2 line-clamp-3 text-[13.5px] leading-relaxed text-[var(--ib-muted)]">{description}</p>}
            {link && <div className={cn("mt-auto pt-5", split && "@min-[520px]:pt-6")}>{link}</div>}
          </div>
        </div>
      )}
    </article>
  );
}
