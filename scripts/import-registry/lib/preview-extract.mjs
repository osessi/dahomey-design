// A source's showcase demo module (Preview, examples, frozen state tiles, gallery thumbs…) cut down to its
// Preview: the function itself, the top-level declarations it reaches, and the imports they use.
// Imports from modules the showcase keeps to itself are dropped; if the Preview needs one of them,
// `extractPreview` returns null and the item gets a demo written for Dahomey (demos/<source>/<slug>.tsx).

/** Top-level chunks of a module: imports, then declarations with their leading comments. */
function chunks(code) {
  const lines = code.split("\n");
  const out = [];
  let cur = null;
  let pendingComment = [];
  let depth = 0;
  const startRe = /^(export\s+)?(default\s+)?(async\s+)?(function\*?|const|let|var|type|interface|class|enum)\s+([A-Za-z_$][\w$]*)/;
  for (const line of lines) {
    if (depth === 0 && (/^import\b/.test(line) || startRe.test(line))) {
      if (cur) out.push(cur);
      const m = line.match(startRe);
      cur = { kind: /^import\b/.test(line) ? "import" : "decl", name: m?.[5] ?? null, lines: [...pendingComment, line] };
      pendingComment = [];
    } else if (depth === 0 && /^\s*(\/\/|\/\*|\*)/.test(line) && (!cur || cur.closed)) {
      pendingComment.push(line);
      continue;
    } else if (cur) cur.lines.push(line);
    depth += (line.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "").match(/[{([]/g) ?? []).length;
    depth -= (line.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, "").match(/[})\]]/g) ?? []).length;
    if (depth < 0) depth = 0;
    if (cur && depth === 0 && cur.kind === "decl") cur.closed = true;
    if (cur && depth === 0 && cur.kind === "import" && /from\s+["'][^"']+["']|^import\s+["']/.test(line)) cur.closed = true;
  }
  if (cur) out.push(cur);
  return out.map((c) => ({ ...c, text: c.lines.join("\n") }));
}

const idents = (text) => new Set(text.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "").match(/[A-Za-z_$][\w$]*/g) ?? []);

/**
 * @param {string} code the demo module
 * @param {{ entry?: string, dropModules?: (spec: string) => boolean, mapModule?: (spec: string) => string }} options
 * @returns {{ code: string, missing: string[] } | null}
 */
export function extractPreview(code, { entry = "Preview", dropModules = () => false, mapModule = (s) => s } = {}) {
  const all = chunks(code);
  const decls = new Map(all.filter((c) => c.kind === "decl" && c.name).map((c) => [c.name, c]));
  if (!decls.has(entry)) return null;
  const keep = new Set([entry]);
  const queue = [entry];
  while (queue.length) {
    const name = queue.pop();
    for (const id of idents(decls.get(name).text)) if (decls.has(id) && !keep.has(id)) keep.add(id), queue.push(id);
  }
  const used = new Set([...keep].flatMap((n) => [...idents(decls.get(n).text)]));
  const imports = [];
  const missing = [];
  for (const c of all.filter((x) => x.kind === "import")) {
    const spec = c.text.match(/from\s+["']([^"']+)["']/)?.[1] ?? c.text.match(/^import\s+["']([^"']+)["']/)?.[1];
    if (!spec) continue;
    const m = c.text.match(/^import\s+(type\s+)?([\s\S]*?)\s+from/);
    if (!m) {
      if (!dropModules(spec)) imports.push(c.text); // side-effect import (a showcase stylesheet is dropped)
      continue;
    }
    const isType = Boolean(m[1]);
    const clause = m[2];
    const names = [];
    let def = null;
    let ns = null;
    const braces = clause.match(/\{([\s\S]*)\}/);
    if (braces) for (const part of braces[1].split(",").map((s) => s.trim()).filter(Boolean)) names.push(part);
    const head = clause.replace(/\{[\s\S]*\}/, "").replace(/,\s*$/, "").trim();
    if (head.startsWith("* as ")) ns = head.slice(5).trim();
    else if (head) def = head.replace(/,$/, "").trim();
    const local = (p) => p.replace(/^type\s+/, "").split(/\s+as\s+/).pop().trim();
    const keptNames = names.filter((p) => used.has(local(p)));
    const keptDef = def && used.has(def) ? def : null;
    const keptNs = ns && used.has(ns) ? ns : null;
    if (!keptNames.length && !keptDef && !keptNs) continue;
    if (dropModules(spec)) {
      missing.push(...[keptDef, keptNs, ...keptNames.map(local)].filter(Boolean).map((n) => `${n} (${spec})`));
      continue;
    }
    const parts = [keptDef, keptNs ? `* as ${keptNs}` : null, keptNames.length ? `{ ${keptNames.join(", ")} }` : null].filter(Boolean).join(", ");
    imports.push(`import ${isType ? "type " : ""}${parts} from "${mapModule(spec)}"`);
  }
  if (missing.length) return { code: null, missing };
  const body = all
    .filter((c) => c.kind === "decl" && keep.has(c.name))
    .map((c) => c.text.replace(/^export\s+(?:default\s+)?(?=(?:async\s+)?(?:function|const|let|var|type|interface|class|enum)\b)/m, ""))
    .join("\n\n");
  return { code: `${imports.join("\n")}\n\n${body}\n\nexport default ${entry}\n`, missing: [] };
}
