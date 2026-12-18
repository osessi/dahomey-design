/*
 * The one place that knows the registry's public URL and how to install an
 * item. The URL is the `homepage` of registry.json, which the shadcn CLI also
 * reads; the docs, the AI prompt, the v0 link and the README all derive from it.
 * next.config.ts (and vitest.config.ts) inline it as REGISTRY_HOMEPAGE, so client
 * components get the string without bundling the whole registry.
 */

/** Public URL of the registry and the site. */
export const SITE_URL: string = process.env.REGISTRY_HOMEPAGE as string;

export const PACKAGE_MANAGERS = ["pnpm", "npm", "yarn", "bun"] as const;
export type PackageManager = (typeof PACKAGE_MANAGERS)[number];

const RUNNERS: Record<PackageManager, string> = {
  pnpm: "pnpm dlx",
  npm: "npx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
};

/** URL of one item's JSON in the registry. */
export function itemUrl(name: string): string {
  return `${SITE_URL}/r/${name}.json`;
}

/** The `registries` entry a project's components.json needs for `@dahomey/<name>`. */
export const REGISTRIES_ENTRY = `"registries": { "@dahomey": "${SITE_URL}/r/{name}.json" }`;

/** The shadcn CLI prefix for a package manager, e.g. `pnpm dlx shadcn@latest add`. */
export function addPrefix(pm: PackageManager): string {
  return `${RUNNERS[pm]} shadcn@latest add`;
}

/**
 * The shadcn CLI command that installs an item: `@dahomey/<name>` (needs the
 * registry in components.json, see /docs/installation), or with `url` the
 * item's full URL, which works in any shadcn project without setup.
 */
export function installCommand(pm: PackageManager, name: string, options: { url?: boolean } = {}): string {
  return `${addPrefix(pm)} ${options.url ? itemUrl(name) : `@dahomey/${name}`}`;
}

/** Where the one-time `@dahomey` setup is explained. */
export const SETUP_HREF = "/docs/installation#declarer-le-registre";
