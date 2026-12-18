"use client";

import { flagSvgPath, type FlagEntry, type FlagFile } from "@/lib/flags/types";
import { cn } from "@/lib/utils";
import { Flag, type FlagData, type FlagShape } from "@/registry/dahomey/ui/flag";

/** The file that best shows a flag in a shape, and whether it must be cropped to fill. */
export function fileFor(entry: FlagEntry, shape: FlagShape): { file: FlagFile; cover: boolean } {
  const has = (f: FlagFile) => Boolean(entry.shapes[f]);
  if (shape === "rect" || shape === "wave") return has("rect") ? { file: "rect", cover: false } : { file: has("square") ? "square" : "circle", cover: false };
  if (shape === "circle" && has("circle")) return { file: "circle", cover: false };
  if (has("square")) return { file: "square", cover: false };
  if (has("rect")) return { file: "rect", cover: true };
  return { file: "circle", cover: false };
}

/** Flag data whose drawings are the hosted files, for the wave of the site's grid and panel. */
export function hostedFlag(entry: FlagEntry): FlagData {
  const image = (file: FlagFile, w: number, h: number) =>
    entry.shapes[file] ? { viewBox: `0 0 ${w} ${h}`, body: `<image href="${flagSvgPath(file, entry.id)}" width="${w}" height="${h}" preserveAspectRatio="none"/>` } : undefined;
  return { id: entry.id, name: entry.fr, en: entry.en, rect: image("rect", 640, 480), square: image("square", 512, 512), circle: image("circle", 512, 512) };
}

/**
 * A flag of the collection in a shape: the hosted file in an <img> (cropped,
 * rounded or circled by CSS), or the waving cloth.
 */
export function FlagPicture({ entry, shape, height, className, alt = "" }: { entry: FlagEntry; shape: FlagShape; height: number; className?: string; alt?: string }) {
  if (shape === "wave") return <Flag flag={hostedFlag(entry)} shape="wave" size={height} strips={height > 80 ? 48 : 20} title={alt || undefined} aria-hidden={alt ? undefined : true} className={className} />;
  const { file, cover } = fileFor(entry, shape);
  const square = shape !== "rect" || !entry.shapes.rect;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG files, hundreds of them: no optimiser
    <img
      src={flagSvgPath(file, entry.id)}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      style={{ height, width: square ? height : (height * 4) / 3 }}
      className={cn(
        "block",
        cover ? "object-cover" : "object-contain",
        entry.kind === "signal" ? "" : "outline outline-1 -outline-offset-1 outline-black/12",
        shape === "circle" && "rounded-full",
        shape === "rounded" && "rounded-[18.75%]",
        (shape === "rect" || shape === "square") && "rounded-[2px]",
        className,
      )}
    />
  );
}
