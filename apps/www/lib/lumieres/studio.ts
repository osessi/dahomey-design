/* Pure helpers of the light studio (components/tools/light-studio.tsx): frames, export sizes, names. */

export const STUDIO_ASPECTS = ["16:9", "21:9", "1:1", "4:5", "9:16"] as const;
export type StudioAspect = (typeof STUDIO_ASPECTS)[number];

/** Width over height. */
export function aspectRatio(aspect: StudioAspect): number {
  const [w, h] = aspect.split(":").map(Number);
  return w / h;
}

/** The PNG sizes offered for a frame, smallest first; every one keeps the frame's ratio. */
export function exportSizes(aspect: StudioAspect): { width: number; height: number }[] {
  const ratio = aspectRatio(aspect);
  const shorts = aspect === "1:1" ? [1080, 2048, 4096] : [720, 1080, 1440, 2160];
  return shorts.map((s) => (ratio >= 1 ? { width: Math.round(s * ratio), height: s } : { width: s, height: Math.round(s / ratio) }));
}

/** The largest side the studio exports (most GPUs draw 8192 px; beyond, the export is refused). */
export const MAX_EXPORT_SIDE = 8192;

/** A custom export width, clamped, with the height that keeps the frame's ratio. */
export function customSize(aspect: StudioAspect, width: number): { width: number; height: number } {
  const ratio = aspectRatio(aspect);
  const maxWidth = ratio >= 1 ? MAX_EXPORT_SIDE : Math.floor(MAX_EXPORT_SIDE * ratio);
  const w = Math.min(maxWidth, Math.max(64, Math.round(Number.isFinite(width) ? width : 1920)));
  return { width: w, height: Math.round(w / ratio) };
}

/** The video size for a frame: its short side at 720 or 1080 px, rounded to even pixels for the encoder. */
export function videoSize(aspect: StudioAspect, short: 720 | 1080): { width: number; height: number } {
  const ratio = aspectRatio(aspect);
  const even = (x: number) => Math.round(x / 2) * 2;
  return ratio >= 1 ? { width: even(short * ratio), height: short } : { width: short, height: even(short / ratio) };
}

/** A file name for an export: lumiere-<preset or shape>-<width>x<height>.<ext>. */
export function exportName(base: string, size: { width: number; height: number } | null, ext: string): string {
  const slug = base.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "lumiere";
  return `lumiere-${slug}${size ? `-${size.width}x${size.height}` : ""}.${ext}`;
}

/** The first WebM type this browser can record, or null (no video export then). */
export function pickVideoType(isSupported: (type: string) => boolean): string | null {
  for (const type of ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"]) if (isSupported(type)) return type;
  return null;
}
