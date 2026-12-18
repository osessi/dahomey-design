// mangacn's stylesheet (registry/manga/base/mangacn.css) rewritten for Dahomey.
//
// mangacn styles a whole app: its :root and .dark blocks repaint shadcn's tokens (primary = ink, radius 0),
// and a few unlayered rules restyle every dialog overlay, the body font and every animation under reduced
// motion. In Dahomey the kit only draws its own pieces:
//   - ink is --foreground, paper is --background, the accent is the theme's --primary (10 themes, both modes);
//   - the token blocks, the accent presets, the global overlay / navigation-menu / body / focus rules go;
//   - the lettering and sound-effect faces fall back to Geist (the OFL fonts are not added);
//   - reduced motion stops the kit's own steps only (elements marked data-manga).
// Utilities, keyframes and knobs are kept as written.

/** Top-level blocks of a stylesheet: { head, body, text } (comments kept with the block that follows). */
export function blocks(css) {
  const out = [];
  let i = 0;
  let start = 0;
  while (i < css.length) {
    if (css.startsWith("/*", i)) {
      i = css.indexOf("*/", i) + 2;
      continue;
    }
    const ch = css[i];
    if (ch === ";" ) {
      // A statement at the top level (`@custom-variant …;`).
      out.push({ text: css.slice(start, i + 1) });
      start = i + 1;
      i++;
      continue;
    }
    if (ch === "{") {
      let depth = 0;
      let j = i;
      for (; j < css.length; j++) {
        if (css.startsWith("/*", j)) {
          j = css.indexOf("*/", j) + 1;
          continue;
        }
        if (css[j] === "{") depth++;
        else if (css[j] === "}" && --depth === 0) break;
      }
      out.push({ text: css.slice(start, j + 1) });
      start = j + 1;
      i = j + 1;
      continue;
    }
    i++;
  }
  const rest = css.slice(start);
  if (rest.trim()) out.push({ text: rest });
  return out.map((b) => {
    const code = b.text.replace(/\/\*[\s\S]*?\*\//g, "").trim();
    return { ...b, head: code.replace(/\s*\{[\s\S]*$/, "").replace(/\s+/g, " ").trim() };
  });
}

/** The body of a block (between its outer braces). */
const inner = (text) => text.slice(text.indexOf("{") + 1, text.lastIndexOf("}"));

/** Tokens: ink, paper and the accent on Dahomey's. */
export function mapTokens(code) {
  return code
    .replace(/var\(--primary-foreground\)/g, "var(--background)")
    .replace(/var\(--primary\)/g, "var(--foreground)")
    .replace(/var\(--border\)/g, "var(--foreground)")
    .replace(/var\(--ink\)/g, "var(--foreground)")
    .replace(/var\(--paper\)/g, "var(--background)")
    .replace(/var\(--destructive\)/g, "var(--mg-accent)");
}

const DROP_TOP = [
  /^:root$/,
  /^\.dark$/,
  /data-accent=/,
  /data-slot="dialog-overlay"/,
  /navigation-menu-content/,
];

function rewriteTheme(text) {
  const body = inner(text)
    .split("\n")
    .filter((l) => !/--font-(sans|heading):/.test(l))
    .map((l) =>
      l
        .replace(/^(\s*--font-letter:).*$/, "$1 var(--font-manga-letter, var(--font-sans));")
        .replace(/^(\s*--font-sfx:).*$/, "$1 var(--font-manga-sfx, var(--font-sans));")
        .replace(/^(\s*--color-paper:).*$/, "$1 var(--background);")
        .replace(/^(\s*--color-ink:).*$/, "$1 var(--foreground);"),
    )
    .join("\n");
  return `@theme inline {${body}}`;
}

function rewriteBase(text) {
  const kept = [];
  for (const b of blocks(inner(text))) {
    if (/^:root$/.test(b.head)) kept.push(b.text);
    else if (/pointer: coarse/.test(b.head)) kept.push(b.text);
    else if (/prefers-reduced-motion/.test(b.head))
      kept.push(
        "\n\n  /* The kit's stepped motion stops under reduced motion (its own elements only). */\n  @media (prefers-reduced-motion: reduce) {\n    [data-manga],\n    [data-manga] *,\n    [data-manga]::before,\n    [data-manga]::after,\n    [data-manga] *::before,\n    [data-manga] *::after {\n      animation: none !important;\n      transition: none !important;\n    }\n  }",
      );
    // `*`, `body`, `.bg-muted` and `:focus-visible` would restyle the whole site: they go.
  }
  return `@layer base {\n${kept.map((k) => k.replace(/^\n+/, "")).join("\n\n")}\n}`;
}

export function dahomeyMangaCss(source) {
  const parts = [];
  for (const b of blocks(source)) {
    if (DROP_TOP.some((re) => re.test(b.head))) continue;
    if (/^@theme inline$/.test(b.head)) parts.push(rewriteTheme(b.text));
    else if (/^@layer base$/.test(b.head)) parts.push(rewriteBase(b.text));
    else parts.push(b.text.replace(/^\s*\/\*[\s\S]*?mangacn base[\s\S]*?\*\/\s*/, ""));
  }
  for (let k = 0; k < parts.length; k++) parts[k] = parts[k].trim();
  const head = [
    "/*",
    " * mangacn's grammar (screentones, ink frames, speed lines, stepped motion), drawn with Dahomey's tokens:",
    " * ink = --foreground, paper = --background, accent = the theme's --primary. Import it once after tailwindcss.",
    " */",
    ":root {",
    "  --mg-accent: var(--primary);",
    "}",
  ].join("\n");
  return `${head}\n${mapTokens(parts.join("\n\n")).replace(/\n{3,}/g, "\n\n").trim()}\n`;
}
