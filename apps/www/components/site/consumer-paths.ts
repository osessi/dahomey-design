/*
 * The registry's files live under registry/dahomey/ in this repository; the
 * shadcn CLI writes them into a project's components/dahomey and lib folders and
 * rewrites their imports. Code shown for copying goes through the same mapping,
 * so what a visitor copies is what `shadcn add` would have written.
 */

const RULES: [from: string, to: string][] = [
  ["registry/dahomey/ui/", "components/dahomey/"],
  ["registry/dahomey/lib/", "lib/"],
];

/** Where a registry file lands in a project, e.g. `components/dahomey/orb/orb.tsx`. */
export function targetPath(file: string): string {
  for (const [from, to] of RULES) if (file.startsWith(from)) return to + file.slice(from.length);
  return file;
}

/** The source with its imports as they read in a project: `@/components/dahomey/…`, `@/lib/…`. */
export function consumerSource(content: string): string {
  return RULES.reduce((code, [from, to]) => code.replaceAll(`@/${from}`, `@/${to}`), content);
}
