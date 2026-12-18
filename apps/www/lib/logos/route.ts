import { logoRegistryItem } from "./export";
import { findLogo, readLogoIndex, readLogoSvg } from "./server";

/** Strict item names: `logo-<slug>.json`, lowercase letters, digits and single hyphens. */
export const LOGO_ITEM = /^logo-([a-z0-9]+(?:-[a-z0-9]+)*)\.json$/;

/**
 * One registry item per logo: `/r/logo-<slug>.json`. The files are read from the
 * generated data on disk, and only those the index lists for that slug; the
 * request (its host included) never decides what is read or which URLs the
 * item names.
 */
export function logoItemResponse(name: string): Response {
  const match = LOGO_ITEM.exec(name);
  if (!match) return Response.json({ error: "Not found" }, { status: 404 });
  const index = readLogoIndex();
  if (!index) return Response.json({ error: "Logo data unavailable" }, { status: 503 });
  const logo = findLogo(match[1]);
  if (!logo) return Response.json({ error: "Not found" }, { status: 404 });
  try {
    return Response.json(logoRegistryItem(index, logo, (file) => readLogoSvg(logo, file)), {
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
    });
  } catch {
    return Response.json({ error: "Logo data unavailable" }, { status: 503 });
  }
}
