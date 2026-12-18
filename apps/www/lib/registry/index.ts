import registry from "../../registry.json";

export { CATEGORIES, type Category, type ItemMeta } from "./types";
import { CATEGORIES, type Category, type ItemMeta } from "./types";

/** Days an item shows « Nouveau » after its last update. */
export const NEW_FOR_DAYS = 30;

/**
 * Whether `updatedAt` falls within the last NEW_FOR_DAYS days. `now` defaults to the build
 * date (next.config.ts), so the server HTML and the client agree until the next deployment.
 */
export function isRecent(updatedAt: string, now: number = buildTime()): boolean {
  const age = now - Date.parse(`${updatedAt}T00:00:00Z`);
  return age >= 0 && age <= NEW_FOR_DAYS * 86_400_000;
}

function buildTime(): number {
  const date = process.env.BUILD_DATE;
  return date ? Date.parse(`${date}T00:00:00Z`) : Date.now();
}

const items: ItemMeta[] = registry.items.map((item) => ({
  name: item.name,
  title: item.meta.title,
  description: item.meta.description,
  category: item.meta.category as Category,
  pro: item.meta.pro,
  isNew: isRecent(item.meta.updatedAt),
  updatedAt: item.meta.updatedAt,
  tags: item.meta.tags,
}));

export function getItems(): ItemMeta[] {
  return items;
}

export function getItem(name: string): ItemMeta | undefined {
  return items.find((item) => item.name === name);
}

export function countByCategory(): Record<Category, number> {
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  for (const item of items) counts[item.category] += 1;
  return counts;
}
