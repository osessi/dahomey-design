import { illuRegistryItem } from "./export";
import { findIllustration, readIlluSvg } from "./server";

/** Strict item names: `illu-<lib>-<slug>.json`, lowercase letters, digits and single hyphens. */
export const ILLU_ITEM = /^illu-([a-z0-9]+(?:-[a-z0-9]+)*)\.json$/;

/**
 * One registry item per illustration: `/r/illu-<lib>-<slug>.json`. The drawing is
 * read from the generated data, only for a name the index lists.
 */
export function illuItemResponse(name: string): Response {
  const match = ILLU_ITEM.exec(name);
  if (!match) return Response.json({ error: "Not found" }, { status: 404 });
  const entry = findIllustration(match[1]);
  if (!entry) return Response.json({ error: "Not found" }, { status: 404 });
  const svg = readIlluSvg(entry);
  if (!svg) return Response.json({ error: "Illustration data unavailable" }, { status: 503 });
  try {
    return Response.json(illuRegistryItem(entry, svg), { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } });
  } catch {
    return Response.json({ error: "Illustration data unavailable" }, { status: 503 });
  }
}
