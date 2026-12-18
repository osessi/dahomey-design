import type { Figure } from "@/registry/dahomey/ui/isometric/types";

/**
 * The isometric figures (the source of registry-isometric.json), loaded once, on demand:
 * when the panel opens. Their drawings are what the previews render, so the docs bundle
 * never carries them.
 */
let figures: Promise<Figure[]> | null = null;

export function loadFigures(): Promise<Figure[]> {
  figures ??= import("@/lib/isometric/catalogue")
    .then((m) => m.FIGURES)
    .catch((error) => {
      figures = null;
      throw error;
    });
  return figures;
}
