import { flagRegistryItem } from "./export";
import { findFlag, readFlagFile, readFlagIndex } from "./server";

/** Strict item names: `flag-<code>.json`, lowercase letters, digits and single hyphens. */
export const FLAG_ITEM = /^flag-([a-z0-9]+(?:-[a-z0-9]+)*)\.json$/;

/**
 * One registry item per flag: `/r/flag-<code>.json`. The drawings are read from
 * the generated data on disk, only the files the index lists for that code;
 * the request (its host included) never decides what is read or which URLs
 * the item names.
 */
export function flagItemResponse(name: string): Response {
  const match = FLAG_ITEM.exec(name);
  if (!match) return Response.json({ error: "Not found" }, { status: 404 });
  const index = readFlagIndex();
  if (!index) return Response.json({ error: "Flag data unavailable" }, { status: 503 });
  const entry = findFlag(match[1]);
  if (!entry) return Response.json({ error: "Not found" }, { status: 404 });
  try {
    return Response.json(flagRegistryItem(index, entry, (file) => readFlagFile(entry, file)), {
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    });
  } catch {
    return Response.json({ error: "Flag data unavailable" }, { status: 503 });
  }
}
