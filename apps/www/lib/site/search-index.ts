import type { AdvancedIndex } from "fumadocs-core/search/server";
import { ITEM_PAGE_FAMILIES } from "@/lib/item-pages/families";
import { CATEGORIES, type ItemMeta } from "@/lib/registry/types";
import { CATEGORY_LABELS, displayTitle, itemHref, variantParent } from "./nav";

/**
 * Search records for registry items: title, name, description and tags. Variants named
 * `<parent>-<variant>` (orb-sleeping…) are folded into their parent's record, like in the
 * sidebar: one hit per component, still found by a variant's name or tags.
 */
export function itemIndexes(items: ItemMeta[]): AdvancedIndex[] {
  const indexes: AdvancedIndex[] = [];
  for (const category of CATEGORIES) {
    const inCategory = items.filter((i) => i.category === category);
    const parentOf = variantParent(inCategory);
    const variants = new Map<string, ItemMeta[]>();
    for (const item of inCategory) {
      const parent = parentOf(item.name);
      if (parent) variants.set(parent, [...(variants.get(parent) ?? []), item]);
    }
    for (const item of inCategory) {
      if (parentOf(item.name)) continue;
      const folded = variants.get(item.name) ?? [];
      indexes.push({
        id: `item:${item.name}`,
        title: displayTitle(item),
        description: item.description,
        url: itemHref(item.name),
        breadcrumbs: ["Composants", CATEGORY_LABELS[category]],
        structuredData: {
          headings: [],
          contents: [
            { heading: undefined, content: `@dahomey/${item.name}` },
            { heading: undefined, content: item.description },
            { heading: undefined, content: [...item.tags, ...folded.flatMap((v) => [v.name, ...v.tags])].join(" ") },
          ],
        },
      });
    }
  }
  return indexes;
}

/**
 * Search records for the item pages of the large catalogues (isometric figures, sounds,
 * Fa signs…): title, short description, group and search words, under the catalogue's name.
 */
export function itemPageIndexes(families = ITEM_PAGE_FAMILIES): AdvancedIndex[] {
  return families.flatMap((family) =>
    family.entries().map((e) => ({
      id: e.href,
      title: e.title,
      description: e.description,
      url: e.href,
      breadcrumbs: [family.label, e.group],
      structuredData: {
        headings: [],
        contents: [{ heading: undefined, content: [e.group, ...(e.keywords ?? [])].join(" ") }],
      },
    })),
  );
}
