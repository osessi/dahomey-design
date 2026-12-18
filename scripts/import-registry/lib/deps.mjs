// registryDependencies of an imported item, rewritten for Dahomey:
//   - another item of the same source → our copy, by absolute URL (`<homepage>/r/<prefix>-<name>.json`);
//   - a shadcn base item we have an equivalent for (button, card…) → ours, by absolute URL,
//     and its import path moves to `@/components/dahomey/<name>`;
//   - `utils` is dropped: every shadcn project has `@/lib/utils`, and reinstalling it could overwrite the project's own;
//   - any other shadcn base item stays by name (it installs from ui.shadcn.com).

/** shadcn base items Dahomey ships with a compatible API: name → Dahomey item. */
export const DAHOMEY_EQUIVALENTS = {
  button: "button",
  badge: "badge",
  card: "card",
  input: "input",
  textarea: "textarea",
  label: "label",
  kbd: "kbd",
};

/** The import aliases a shadcn base item is used by. */
const baseImports = (name) => [`@/components/ui/${name}`, `@/registry/new-york/ui/${name}`, `@/registry/default/ui/${name}`, `@/registry/ui/${name}`];

/**
 * @param {string[]} deps the source item's registryDependencies
 * @param {object} ctx
 * @param {string} ctx.homepage Dahomey's registry homepage
 * @param {(name: string) => string | null} ctx.ourName our registry name for a source item name, or null
 * @param {string[]} [ctx.sourceUrls] URL prefixes of the source registry, e.g. `https://hairlineui.com/r/`
 * @param {string} [ctx.namespace] the source's namespace, e.g. `@remocn`
 * @param {Record<string,string>} [ctx.equivalents]
 * @returns {{ registryDependencies: string[], externals: Record<string, string>, internal: string[], shadcn: string[] }}
 */
export function mapRegistryDependencies(deps = [], { homepage, ourName, sourceUrls = [], namespace, equivalents = DAHOMEY_EQUIVALENTS }) {
  /** @type {string[]} */
  const registryDependencies = [];
  /** @type {Record<string, string>} */
  const externals = {};
  /** @type {string[]} */
  const internal = [];
  /** @type {string[]} */
  const shadcn = [];
  const add = (d) => {
    if (!registryDependencies.includes(d)) registryDependencies.push(d);
  };
  for (const raw of deps) {
    // `https://hairlineui.com/r/x.json?as=dependency`: the query is a hint for the source's own site.
    const dep = raw.replace(/\?.*$/, "");
    let name = null;
    if (namespace && dep.startsWith(`${namespace}/`)) name = dep.slice(namespace.length + 1);
    for (const prefix of sourceUrls) if (dep.startsWith(prefix)) name = dep.slice(prefix.length).replace(/\.json$/, "");
    const isUrl = /^https?:\/\//.test(dep);
    if (name === null && !isUrl && !dep.startsWith("@")) name = dep;
    if (name !== null) {
      const ours = ourName(name);
      if (ours) {
        add(`${homepage}/r/${ours}.json`);
        internal.push(name);
        continue;
      }
      if (name === "utils") continue;
      if (equivalents[name]) {
        add(`${homepage}/r/${equivalents[name]}.json`);
        for (const spec of baseImports(name)) externals[spec] = `@/components/dahomey/${equivalents[name]}`;
        continue;
      }
      if (!dep.startsWith("@") && !isUrl) {
        add(dep);
        shadcn.push(dep);
        continue;
      }
    }
    // Another registry entirely (or a source item we did not import): kept as it is, and reported.
    add(dep);
  }
  return { registryDependencies, externals, internal, shadcn };
}
