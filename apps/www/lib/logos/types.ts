/** Shapes of the files written by scripts/logos/build.mjs to public/logos/data. */

export type LogoSource = {
  id: "svgl" | "logoforge" | "simple-icons";
  name: string;
  url: string;
  repo: string;
  commit: string;
  license: string;
  copyright: string;
  count: number;
};

export type LogoCategory = { id: string; en: string; fr: string; count: number };

/** A variant's form: 0 none, 1 one file for both themes, 2 a light and a dark file. */
export type VariantForm = 0 | 1 | 2;

export type LogoEntry = {
  slug: string;
  title: string;
  subtitle?: string;
  aliases?: string[];
  /** Indexes in `categories`. */
  cats: number[];
  /** The brand's site. */
  url: string | null;
  /** The brand's guidelines, when the source lists them. */
  guidelines: string | null;
  /** Index in `sources`. */
  source: number;
  icon: VariantForm;
  wordmark: VariantForm;
  /** Upstream files: SVGL library names, or `<logoforge slug>/<file>`. */
  files: string[];
  /** Licence of the files (Logoforge), or an icon's own licence (Simple Icons); null otherwise. */
  license: { file: string; origin: string } | null;
  /** Simple Icons: the brand's official colour, RRGGBB. */
  hex?: string;
  /** Simple Icons: the variant drawn in the plain black (light) or white (dark) version, where the colour would not read. */
  mono?: LogoTheme;
};

export type LogoIndex = {
  v: string;
  total: number;
  sources: LogoSource[];
  categories: LogoCategory[];
  logos: LogoEntry[];
};

export type LogoTheme = "light" | "dark";
export type LogoKind = "icon" | "wordmark";

export const LOGO_DATA_URL = "/logos/data";

/** Name (no extension) of the file of a logo's variant, for a theme. Null when the logo has none. */
export function logoFile(logo: Pick<LogoEntry, "slug" | "icon" | "wordmark">, kind: LogoKind = "icon", theme: LogoTheme = "light"): string | null {
  const form = kind === "icon" ? logo.icon : logo.wordmark;
  const base = kind === "icon" ? logo.slug : `${logo.slug}-wordmark`;
  if (form === 1) return base;
  if (form === 2) return `${base}-${theme}`;
  return null;
}

/** Every file of a logo, in a stable order. */
export function logoFiles(logo: Pick<LogoEntry, "slug" | "icon" | "wordmark">): string[] {
  const out: string[] = [];
  for (const kind of ["icon", "wordmark"] as const) {
    const form = kind === "icon" ? logo.icon : logo.wordmark;
    if (form === 1) out.push(logoFile(logo, kind)!);
    if (form === 2) out.push(logoFile(logo, kind, "light")!, logoFile(logo, kind, "dark")!);
  }
  return out;
}

/** Public path of a cleaned file. */
export const logoSvgPath = (file: string) => `${LOGO_DATA_URL}/svg/${file}.svg`;

/** Links to the upstream files a logo comes from. */
export function upstreamUrls(index: Pick<LogoIndex, "sources">, logo: LogoEntry): string[] {
  const source = index.sources[logo.source];
  return logo.files.map((f) =>
    source.id === "svgl"
      ? `${source.url}/library/${f}`
      : source.id === "simple-icons"
        ? `${source.repo}/blob/${source.commit}/icons/${f}`
        : `${source.repo}/blob/${source.commit}/logos/${f}`,
  );
}
