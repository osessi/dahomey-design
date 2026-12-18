import { SURFACES, themeVars } from "@/lib/theme/export";
import { isHex, isPresetId, PRESETS } from "@/lib/theme/presets";

const SCHEMA = "https://ui.shadcn.com/schema/registry-item.json";

function bad(message: string) {
  return Response.json({ error: message }, { status: 400, headers: { "Cache-Control": "no-store" } });
}

/** Successful answers are a pure function of the URL: let browsers and the CDN keep them. */
const CACHE = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800";

/**
 * A palette as a shadcn `registry:theme` item. Either one of the ten themes,
 * with its own light and dark colours: `/r/theme?preset=kente`; or a custom
 * palette: `/r/theme?primary=%23rrggbb&brand2=%23rrggbb&brand3=%23rrggbb`,
 * where `brand2` and `brand3` default to the primary colour. `preset` wins:
 * colours given with it are ignored.
 */
export function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const preset = params.get("preset");
  if (preset !== null) {
    if (!isPresetId(preset)) return bad(`"preset" must be one of: ${Object.keys(PRESETS).join(", ")}`);
    return item(`dahomey-theme-${preset}`, `Dahomey ${PRESETS[preset].label} theme`, `Dahomey Design in the ${PRESETS[preset].label} theme.`, {
      light: themeVars(PRESETS[preset].light),
      dark: themeVars(PRESETS[preset].dark),
    });
  }

  const primary = params.get("primary");
  const brand2 = params.get("brand2") ?? primary;
  const brand3 = params.get("brand3") ?? primary;

  for (const [key, value] of [
    ["primary", primary],
    ["brand2", brand2],
    ["brand3", brand3],
  ] as const) {
    if (!isHex(value)) return bad(`"${key}" must be a #rrggbb colour`);
  }

  // Narrowed by the loop above.
  const vars = themeVars({
    primary: (primary as string).toLowerCase(),
    brand2: (brand2 as string).toLowerCase(),
    brand3: (brand3 as string).toLowerCase(),
  });
  return item("dahomey-custom-theme", "Dahomey custom theme", "Dahomey Design with your own palette.", { light: vars, dark: vars });
}

function item(name: string, title: string, description: string, vars: { light: Record<string, string>; dark: Record<string, string> }) {
  const body = {
    $schema: SCHEMA,
    name,
    type: "registry:theme",
    title,
    description,
    cssVars: {
      theme: Object.fromEntries(
        ["brand-2", "brand-3", "surface-1", "surface-2", "surface-3"].map((name) => [`color-${name}`, `var(--${name})`]),
      ),
      // The neutral surfaces Dahomey components sit on, so the theme alone is enough for every item.
      light: { ...vars.light, ...SURFACES.light },
      dark: { ...vars.dark, ...SURFACES.dark },
    },
  };
  return Response.json(body, { headers: { "Cache-Control": CACHE } });
}
