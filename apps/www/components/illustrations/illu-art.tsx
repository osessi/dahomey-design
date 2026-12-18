"use client";

import { useEffect, useState } from "react";
import { fetchIlluSvg, shownSvg } from "@/lib/illustrations/client";
import { svgPathOf, type IlluIndexEntry } from "@/lib/illustrations/types";
import { useTheme } from "@/lib/theme/theme-provider";
import { cn } from "@/lib/utils";

/**
 * One illustration as an image: the original file, or (art with an accent,
 * `themed`) a copy with the accent in the theme's colour.
 */
export function IlluArt({ entry, themed, className, lazy = true }: { entry: IlluIndexEntry; themed: boolean; className?: string; lazy?: boolean }) {
  const { preset, custom, mode } = useTheme();
  const recolor = themed && !!entry.accents?.length;
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!recolor) return;
    let live = true;
    let url: string | null = null;
    // After the theme's variables are applied.
    const frame = requestAnimationFrame(() => {
      fetchIlluSvg(entry.file).then(
        (svg) => {
          if (!live) return;
          url = URL.createObjectURL(new Blob([shownSvg(entry, svg, true)], { type: "image/svg+xml" }));
          setSrc(url);
        },
        () => {},
      );
    });
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      if (url) URL.revokeObjectURL(url);
    };
  }, [recolor, entry, preset, custom, mode]);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG files, no optimisation to do
    <img
      src={recolor && src ? src : svgPathOf(entry)}
      alt=""
      loading={lazy ? "lazy" : "eager"}
      decoding="async"
      draggable={false}
      className={cn("object-contain", className)}
    />
  );
}
