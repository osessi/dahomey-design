import { useMessages } from "next-intl";
import { getMessages } from "next-intl/server";
import type { Locale } from "./locales";

type Table = Record<string, string>;
type NavMessages = { labels?: Table; navIds?: Table };

export type LabelFn = (label: string, id?: string) => string;

/** The translation of a navigation label: by its stable id first, then by its French text, else as is. */
export const lookup =
  ({ labels, navIds }: NavMessages): LabelFn =>
  (label, id) =>
    (id !== undefined ? navIds?.[id] : undefined) ?? labels?.[label] ?? label;

/**
 * Navigation labels (sidebar entries and groups, breadcrumbs, collection names) are translated
 * through two tables of messages/<locale>.json:
 * - `navIds["f-interrupteurs"]`: by the stable id of a node (the usage taxonomy's universes,
 *   sections and sub-sections, `dh-*` rows, imported sources by catalogue id);
 * - `labels["Isométriques"]`: by the French text, for nodes without an id.
 * A label found in neither is shown as is, so component names and new entries never break.
 */
export function useLabel(): LabelFn {
  return lookup(useMessages() as NavMessages);
}

export async function getLabel(locale: Locale): Promise<LabelFn> {
  return lookup((await getMessages({ locale })) as NavMessages);
}
