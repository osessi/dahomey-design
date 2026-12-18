/*
 * Icons in Ifa's answers, through a small adapter: the icon library lives in its own data
 * files (public/icons/data) and may not be in every build. Ifa only needs the hits below.
 *
 * To plug a library in, make `loadIconSource` return a module that implements `IconSource`,
 * e.g. `return (await import("./icons-adapter")).iconSource`. While it returns null, Ifa
 * searches the components, blocks and isometric figures only.
 */

/** One icon Ifa can suggest. */
export type IconHit = {
  /** Unique id, e.g. `lucide-arrow-right`. */
  id: string;
  /** Display name, e.g. « Arrow right ». */
  title: string;
  /** Where it comes from, shown on the card (its set or category). */
  category: string;
  /** The registry item that installs it, e.g. `icon-lucide-arrow-right`. */
  item: string;
  /** Its page (the icon library, with this icon open). */
  href: string;
  /** The drawing, as SVG markup produced by the site's own icon engine. */
  svg: string;
};

export interface IconSource {
  /** Icons matching the request, best first, at most `limit`. */
  search(query: string, limit: number): Promise<IconHit[]>;
}

/** The icon source, loaded on demand (at the first request), or null when the build has no icons. */
export async function loadIconSource(): Promise<IconSource | null> {
  return null;
}
