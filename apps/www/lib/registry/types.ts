/*
 * Categories and item metadata, without the registry itself: client components import
 * from here so registry.json (files, CSS variables…) stays out of their bundles.
 */
export const CATEGORIES = ["formulaires", "affichage", "blocs", "effets", "ressources"] as const;

export type Category = (typeof CATEGORIES)[number];

export type ItemMeta = {
  name: string;
  title: string;
  description: string;
  category: Category;
  pro: boolean;
  /** Updated within the last NEW_FOR_DAYS days (from `updatedAt`). */
  isNew: boolean;
  /** ISO date, `YYYY-MM-DD`. */
  updatedAt: string;
  /** Free-form keywords, used for search and by the AI agent. */
  tags: string[];
};
