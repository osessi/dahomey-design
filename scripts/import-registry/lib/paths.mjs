// Where an imported file lives in Dahomey, and how its imports read once moved.
//
// A source item ships files at paths of its own (`components/ui/x.tsx`,
// `registry/remocn/x/index.tsx`, `src/registry/blocks/…`). Every file of a source
// moves under `registry/dahomey/<source>/<rel>` and installs into
// `components/dahomey/<source>/<rel>`, so the relative layout is the same in this
// repository and in a project: imports between files of one source become
// relative, and keep working in both.
import { posix } from "node:path";

/** Prefixes stripped from a source path, longest match first, to get the path inside the source folder. */
export const DEFAULT_STRIP = [
  "src/registry/new-york/ui/",
  "src/registry/default/ui/",
  "src/registry/",
  "registry/new-york/ui/",
  "registry/new-york/",
  "registry/default/ui/",
  "registry/default/",
  "registry/ui/",
  "registry/",
  "src/components/ui/",
  "src/components/",
  "src/",
  "components/ui/",
  "components/",
];

const CODE_EXT = [".tsx", ".ts", ".jsx", ".js", ".mjs", ".css", ".json"];

/** Normalises a path: forward slashes, no leading `./` or `/`, no `@` alias marker. */
export function clean(path) {
  return posix.normalize(path.replace(/\\/g, "/")).replace(/^(\.\/|\/)+/, "").replace(/^@(?=components\/|lib\/|hooks\/)/, "");
}

/**
 * The path of a source file inside its Dahomey source folder.
 * @param {string} path
 * @param {{ strip?: string[], folder?: string }} [options]
 */
export function relPath(path, { strip = DEFAULT_STRIP, folder } = {}) {
  let rel = clean(path);
  const prefixes = [...(folder ? [`components/${folder}/`, `registry/${folder}/`, `src/registry/${folder}/`] : []), ...strip].sort((a, b) => b.length - a.length);
  for (const prefix of prefixes) {
    if (rel.startsWith(prefix)) {
      rel = rel.slice(prefix.length);
      break;
    }
  }
  return rel;
}

/** Where the file sits in this repository, and where `shadcn add` writes it in a project. */
export function placement(source, rel) {
  return {
    path: `registry/dahomey/${source}/${rel}`,
    target: `@components/dahomey/${source}/${rel}`,
    installed: `components/dahomey/${source}/${rel}`,
  };
}

const stripExt = (p) => p.replace(/\.(tsx|ts|jsx|js|mjs)$/, "");

/**
 * A lookup from every name a source file can be imported by (its registry path,
 * its install target, with and without extension or `/index`) to its rel path.
 */
export function buildLookup(files) {
  const lookup = new Map();
  const add = (key, rel) => {
    const k = clean(key);
    for (const variant of [k, stripExt(k), k.replace(/\/index\.(tsx|ts|jsx|js)$/, "")]) if (!lookup.has(variant)) lookup.set(variant, rel);
  };
  for (const file of files) {
    add(file.rel, file.rel);
    add(file.path, file.rel);
    if (file.target) add(file.target.replace(/^~\//, ""), file.rel);
    // shadcn's default targets when the item gives none.
    const base = posix.basename(file.path);
    if (!file.target) {
      if (file.type === "registry:ui") add(`components/ui/${base}`, file.rel);
      if (file.type === "registry:lib") add(`lib/${base}`, file.rel);
      if (file.type === "registry:hook") add(`hooks/${base}`, file.rel);
      if (file.type === "registry:component" || file.type === "registry:block") add(`components/${base}`, file.rel);
    }
  }
  return lookup;
}

/** A relative specifier from one rel path to another, without code extension: `./x`, `../lib/y`. */
export function relativeSpecifier(fromRel, toRel) {
  let spec = posix.relative(posix.dirname(fromRel), toRel);
  if (!spec.startsWith(".")) spec = `./${spec}`;
  if (!/\.(css|json)$/.test(toRel)) spec = stripExt(spec).replace(/\/index$/, "");
  return spec === "." ? "./index" : spec;
}

const IMPORT_RE = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+|\brequire\s*\(\s*)(["'])([^"']+)\2/g;

/**
 * Rewrites a file's import specifiers.
 *   - `@/…` or bare registry paths that name a file of the same source become relative;
 *   - `externals` maps a specifier (exact, or a prefix ending in `/`) to another, e.g.
 *     `@/components/ui/button` → `@/components/dahomey/button`;
 *   - anything else is left as is (npm packages, `@/lib/utils`).
 * Returns the new code and the specifiers that matched nothing (`unresolved`).
 */
/**
 * @param {string} code
 * @param {{ rel: string, origin?: string, lookup: Map<string, string>, externals?: Record<string, string>, keep?: string[] }} options
 * @returns {{ code: string, unresolved: string[] }}
 */
export function rewriteImports(code, { rel, origin = rel, lookup, externals = {}, keep = ["@/lib/utils"] }) {
  const unresolved = new Set();
  const out = code.replace(IMPORT_RE, (whole, head, quote, spec) => {
    if (keep.includes(spec)) return whole;
    if (Object.hasOwn(externals, spec)) return `${head}${quote}${externals[spec]}${quote}`;
    for (const [from, to] of Object.entries(externals)) {
      if (from.endsWith("/") && spec.startsWith(from)) return `${head}${quote}${to}${spec.slice(from.length)}${quote}`;
    }
    let hit = null;
    if (spec.startsWith("@/") || spec.startsWith("~/")) hit = resolveKey(spec.slice(2), lookup);
    else if (spec.startsWith(".")) {
      // Relative to the file's original place, then to its new one.
      hit = resolveKey(posix.join(posix.dirname(clean(origin)), spec), lookup) ?? resolveKey(posix.join(posix.dirname(rel), spec), lookup);
    } else return whole;
    if (hit) return `${head}${quote}${relativeSpecifier(rel, hit)}${quote}`;
    if (spec.startsWith(".")) return whole; // relative to a file we do not ship: left for the type check to catch
    unresolved.add(spec);
    return whole;
  });
  return { code: out, unresolved: [...unresolved] };
}

function resolveKey(key, lookup) {
  const k = clean(key);
  if (lookup.has(k)) return lookup.get(k);
  for (const ext of CODE_EXT) if (lookup.has(k + ext)) return lookup.get(k + ext);
  return null;
}
