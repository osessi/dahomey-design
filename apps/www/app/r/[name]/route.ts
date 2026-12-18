import { iconRegistryItem } from "@/lib/icons/export";
import { readIconChunk, readIconIndex } from "@/lib/icons/server";
import { flagItemResponse } from "@/lib/flags/route";
import { logoItemResponse } from "@/lib/logos/route";
import { mapItemResponse } from "@/lib/maps/route";
import { soundItemResponse } from "@/lib/sounds/route";
import { illuItemResponse } from "@/lib/illustrations/route";

/** Strict item names: `icon-<set>-<name>.json`, lowercase letters, digits and hyphens only. */
const ITEM = /^icon-([a-z0-9]+)-([a-z0-9]+(?:-[a-z0-9]+)*)\.json$/;

const notFound = () => Response.json({ error: "Not found" }, { status: 404 });

/**
 * One registry item per icon: `/r/icon-<set>-<name>.json` (so
 * `@dahomey/icon-lucide-arrow-right`). The drawing is read from the generated
 * data on disk, and only for an id the index lists; the request (its host
 * included) never decides what is read or which URLs the item points to. The
 * other items of the registry are static files in public/r and are served first.
 */
export async function GET(_request: Request, { params }: RouteContext<"/r/[name]">) {
  const { name } = await params;
  // Logos (`logo-<slug>`) and flags (`flag-<code>`) have their own strict routes.
  if (name.startsWith("logo-")) return logoItemResponse(name);
  if (name.startsWith("flag-")) return flagItemResponse(name);
  // Maps (`map-<id>`): the components (map, map-core…) are static files, served before this route.
  if (name.startsWith("map-")) return mapItemResponse(name);
  if (name.startsWith("sound-")) return soundItemResponse(name);
  if (name.startsWith("illu-")) return illuItemResponse(name);
  const match = ITEM.exec(name);
  if (!match) return notFound();

  const index = readIconIndex();
  if (!index) return Response.json({ error: "Icon data unavailable" }, { status: 503 });
  const at = index.ids.indexOf(`${match[1]}-${match[2]}`);
  if (at < 0) return notFound();

  const chunk = readIconChunk(index.chunk[at]);
  const data = chunk?.[at - index.chunkStart[index.chunk[at]]];
  if (!data) return Response.json({ error: "Icon data unavailable" }, { status: 503 });

  const set = index.sets[index.set[at]];
  return Response.json(iconRegistryItem({ id: index.ids[at], name: index.list[at], set }, data), {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
