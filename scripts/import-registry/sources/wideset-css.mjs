// Wideset's stylesheet for Dahomey: the `theme` item of wideset.co (dist/theme.css: tokens as
// @theme, utilities as @utility, keyframes) rewritten so that every Wideset class draws with
// Dahomey's tokens. What changes:
//   - the colour palette (--ws-colors-*) is gone; each colour role of Wideset (fill, text, stroke,
//     semantic, non-semantic) is computed from Dahomey's tokens, once per mode, so it follows
//     --primary / --brand-2 / --brand-3 / --destructive, the surfaces and the ten themes;
//   - the page surfaces map to Dahomey's background and tinted surfaces (no borders by default);
//   - shadows become the hairline ring Wideset itself uses in dark mode (no drop shadows);
//   - radii stop at 12px; fonts are the page's (Geist, Geist Mono);
//   - utility namespaces are `@theme inline`, so only the classes a page uses are emitted;
//   - the dark-mode copies (`.dark { … }`) are gone: Dahomey switches with data-theme.
import { HUE_TOKENS } from "../lib/theme.mjs";

/** Top-level blocks of a stylesheet: { head, body } (body without braces), plus loose text. */
function blocks(css) {
  const out = [];
  let depth = 0;
  let start = 0;
  let head = "";
  for (let i = 0; i < css.length; i++) {
    const c = css[i];
    if (c === "/" && css[i + 1] === "*") {
      const end = css.indexOf("*/", i + 2);
      i = end + 1;
      continue;
    }
    if (c === "{") {
      if (depth === 0) {
        head = css.slice(start, i).replace(/\/\*[\s\S]*?\*\//g, "").trim();
        start = i + 1;
      }
      depth++;
    } else if (c === "}") {
      depth--;
      if (depth === 0) {
        out.push({ head, body: css.slice(start, i) });
        start = i + 1;
      }
    } else if (c === ";" && depth === 0) {
      start = i + 1;
    }
  }
  return out;
}

/** `--name: value;` declarations of a block body (top level only). */
function decls(body) {
  const out = [];
  const clean = body.replace(/\/\*[\s\S]*?\*\//g, "");
  let depth = 0;
  let cur = "";
  for (const c of clean) {
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (c === ";" && depth === 0) {
      const m = cur.trim().match(/^(--[\w-]+)\s*:\s*([\s\S]+)$/);
      if (m) out.push([m[1], m[2].replace(/\s+/g, " ").trim()]);
      cur = "";
    } else cur += c;
  }
  return out;
}

const HUES = { ...HUE_TOKENS, brand: "primary", neutral: null, lime: "brand-3", teal: "brand-3", cyan: "brand-3", indigo: "brand-2", violet: "brand-2", purple: "brand-2", pink: "brand-2", orange: "primary", yellow: "primary", blue: "primary", green: "brand-3", red: "destructive" };
const LIGHTER = { 0: 0, 50: 0.06, 100: 0.12, 200: 0.25, 300: 0.4, 400: 0.6, 500: 0.8 };
const DARKER = { 700: 0.85, 800: 0.7, 900: 0.55, 950: 0.47, 1000: 0.4, 1100: 0.25, 1200: 0.15 };
const pct = (n) => `${Math.round(n * 100)}%`;
const mix = (a, share, b) => (share >= 1 ? a : share <= 0 ? b : `color-mix(in oklab, ${a} ${pct(share)}, ${b})`);

/**
 * A palette colour of Wideset as Dahomey tokens. `light` and `dark` are the light and dark ends of
 * the page in that mode (light mode: white surface and ink; dark mode: ink and background).
 */
function paletteColour(name, { light, dark }) {
  const m = name.match(/^--ws-colors-(?:light|dark)-([a-z]+)-(?:opacity-(\d+)-(\d+)|(\d+))$/);
  if (!m) throw new Error(`unknown Wideset colour ${name}`);
  const [, hue, base, alpha, shade] = m;
  const solid = (s) => {
    const n = Number(s);
    if (hue === "neutral") return mix(dark, Math.min(n, 1100) / 1100, light);
    const token = `var(--${HUES[hue] ?? "primary"})`;
    if (n === 600) return token;
    if (n < 600) return mix(token, LIGHTER[n] ?? 0.8, light);
    return mix(token, DARKER[n] ?? 0.3, dark);
  };
  if (alpha !== undefined) {
    const colour = hue === "neutral" ? (Number(base) >= 600 ? dark : light) : solid(base);
    return mix(colour, Number(alpha) / 100, "transparent");
  }
  return solid(shade);
}

/** Roles Dahomey decides itself, per mode: surfaces, ink on the brand colour, body text. */
const ROLES = {
  dark: {
    "--ws-static-fill-background": "var(--background)",
    "--ws-static-fill-foreground": "var(--surface-1)",
    "--ws-static-fill-panel": "var(--surface-1)",
    "--ws-static-fill-container": "var(--surface-2)",
    "--ws-static-fill-overlay": "var(--surface-3)",
    "--ws-static-text-strong": "var(--foreground)",
    "--ws-static-text-base": "color-mix(in oklab, var(--foreground) 82%, var(--background))",
    "--ws-static-text-subtle": "var(--muted-foreground)",
  },
  light: {
    "--ws-static-fill-background": "var(--background)",
    "--ws-static-fill-foreground": "var(--surface-1)",
    "--ws-static-fill-panel": "var(--surface-1)",
    "--ws-static-fill-container": "var(--surface-1)",
    "--ws-static-fill-overlay": "var(--surface-1)",
    "--ws-static-text-strong": "var(--foreground)",
    "--ws-static-text-base": "color-mix(in oklab, var(--foreground) 82%, var(--surface-1))",
    "--ws-static-text-subtle": "var(--muted-foreground)",
  },
};
for (const mode of ["dark", "light"]) {
  for (const state of ["default", "hover", "pressed"]) ROLES[mode][`--ws-dynamic-text-on-primary-${state}`] = "var(--primary-foreground)";
  ROLES[mode]["--ws-non-semantic-text-brand-on-strong"] = "var(--primary-foreground)";
}

/** Values Dahomey caps: radii above 12px. */
function capRadius(name, value) {
  if (/^--ws-radius-(400|500|600|rounded-2xl|rounded-3xl)$/.test(name)) return "0.75rem";
  return value;
}

const SHADOWS = `:root {
  /* Dahomey separates raised surfaces by tint and a hairline, never by a drop shadow. */
  --ws-elevation-low: 0 0 0 0 transparent;
  --ws-elevation-medium: 0px 0px 0px 1px var(--ws-static-shadow-outline);
  --ws-elevation-high: 0px 0px 0px 1px var(--ws-static-shadow-outline);
  --ws-elevation-controls-control: 0 0 0 0 transparent;
  --ws-elevation-forms-base: 0 0 0 0 transparent;
  --ws-elevation-table-freeze: 0 0 0 0 transparent;
  --ws-elevation-drop-medium: drop-shadow(0 0 1px var(--ws-static-shadow-outline));
  --ws-elevation-drop-controls-tooltip: none;
}`;

/**
 * @param {string} themeCss Wideset's dist/theme.css
 */
export function dahomeyWidesetCss(themeCss) {
  const theme = [];
  const root = [];
  const rest = [];
  const ROLE = /^--ws-(dynamic|static|semantic|non-semantic)-/;
  const modes = { light: [], dark: [] };
  for (const { head, body } of blocks(themeCss)) {
    if (/^@layer base$/.test(head) || head === ".dark") {
      // Dark copies: Dahomey switches with data-theme. The colour roles of dark mode are kept.
      for (const inner of blocks(body)) if (inner.head === ".dark") modes.dark.push(...decls(inner.body).filter(([n]) => ROLE.test(n)));
      continue;
    }
    if (head.startsWith("@theme")) {
      for (const [name, value] of decls(body)) {
        if (name.startsWith("--ws-colors-")) continue;
        if (ROLE.test(name)) {
          modes.light.push([name, value]);
          continue;
        }
        if (name.startsWith("--ws-")) root.push(`  ${name}: ${capRadius(name, value)};`);
        else if (name.startsWith("--font-ws-")) theme.push(`  ${name}: ${/mono/.test(name) ? "var(--font-mono)" : "var(--font-sans)"};`);
        else theme.push(`  ${name}: ${value};`);
      }
      continue;
    }
    if (head === ":root" && /--ws-elevation-/.test(body)) {
      rest.push(SHADOWS);
      continue;
    }
    rest.push(`${head} {${body}}`);
  }
  const roles = (mode) => {
    const ends = mode === "dark" ? { light: "var(--foreground)", dark: "var(--background)" } : { light: "var(--surface-1)", dark: "var(--foreground)" };
    if (!modes[mode].length) throw new Error(`no ${mode} colour roles in Wideset's theme.css`);
    return modes[mode].map(([name, value]) => {
        if (ROLES[mode][name]) return `  ${name}: ${ROLES[mode][name]};`;
        const ref = value.match(/^var\((--ws-colors-[\w-]+)\)$/)?.[1];
        if (!ref) throw new Error(`${mode} ${name}: unexpected value ${value}`);
        return `  ${name}: ${paletteColour(ref, ends)};`;
      });
  };
  return [
    "/* Wideset tokens and utilities, drawn with Dahomey's tokens (see scripts/import-registry/sources/wideset-css.mjs). */",
    "@theme inline {",
    ...theme,
    "}",
    "",
    ":root {",
    ...root,
    "}",
    "",
    "/* Colour roles: light by default (a stock shadcn project), dark under data-theme=\"dark\" (Dahomey) or .dark (shadcn). */",
    ':root,\n[data-theme="light"] {',
    ...roles("light"),
    "}",
    "",
    '[data-theme="dark"],\n.dark {',
    ...roles("dark"),
    "}",
    "",
    ...rest,
    "",
    "/* Wideset sizes its icons with the text (Remix Icon's .remixicon rule); the lucide icons that replace them do the same. */",
    "@layer base {",
    "  .ws-icon {",
    "    width: 1em;",
    "    height: 1em;",
    "  }",
    "}",
    "",
  ].join("\n");
}
