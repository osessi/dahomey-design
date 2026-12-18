// Theme mapping: an imported file loses its own palette, fonts and CSS variables
// and takes Dahomey's tokens instead, so it follows --primary, --brand-2/3, the
// surfaces and the ten themes, in light and dark. Decorative effects the house
// style forbids (gradients, glows, glass) are not rewritten: they are reported.

const NEUTRALS = ["slate", "gray", "zinc", "neutral", "stone", "mauve", "olive", "mist", "taupe"];

/** Tailwind hue families → Dahomey token. Dahomey's brand-2 is a violet, brand-3 a teal. */
export const HUE_TOKENS = {
  blue: "primary",
  sky: "primary",
  orange: "primary",
  amber: "primary",
  yellow: "primary",
  indigo: "brand-2",
  violet: "brand-2",
  purple: "brand-2",
  fuchsia: "brand-2",
  pink: "brand-2",
  teal: "brand-3",
  emerald: "brand-3",
  green: "brand-3",
  cyan: "brand-3",
  lime: "brand-3",
  red: "destructive",
  rose: "destructive",
};

const COLOR_UTILS = [
  "bg",
  "text",
  "border",
  "border-x",
  "border-y",
  "border-t",
  "border-b",
  "border-l",
  "border-r",
  "border-s",
  "border-e",
  "divide",
  "ring",
  "ring-offset",
  "outline",
  "fill",
  "stroke",
  "from",
  "via",
  "to",
  "shadow",
  "inset-shadow",
  "placeholder",
  "caret",
  "accent",
  "decoration",
];

const shadeOf = (s) => (s === "white" ? 0 : s === "black" ? 1000 : Number(s));

/**
 * The token class for a neutral colour, by utility and shade. `scheme` is the
 * source's own default: "light" sources draw dark ink on light paper, "dark"
 * sources the reverse, so their whites are the foreground.
 */
export function neutralToken(util, shade, scheme = "light") {
  let n = shadeOf(shade);
  if (scheme === "dark") n = 1000 - n;
  const kind = util.startsWith("border") || util === "divide" || util === "outline" || util === "ring" || util === "ring-offset" ? "line" : util === "text" || util === "fill" || util === "stroke" || util === "placeholder" || util === "caret" || util === "decoration" || util === "accent" ? "ink" : "paint";
  if (kind === "line") {
    if (n <= 50) return "background";
    if (n >= 900) return "foreground";
    if (n >= 600) return "foreground/25";
    return "border";
  }
  if (kind === "ink") {
    if (n <= 100) return "background";
    if (n <= 300) return "background/70";
    if (n <= 600) return "muted-foreground";
    if (n <= 800) return "foreground/80";
    return "foreground";
  }
  // Fills (bg, gradients, shadows): the surfaces first, ink at the dark end.
  if (n <= 0) return "surface-1";
  if (n <= 50) return "surface-1";
  if (n <= 100) return "surface-2";
  if (n <= 200) return "surface-3";
  if (n <= 400) return "muted-foreground/40";
  if (n <= 600) return "muted-foreground";
  if (n <= 800) return "foreground/80";
  return "foreground";
}

/** The token class for a hue colour: tints at the light end, the token itself from 500. */
export function hueToken(family, shade, scheme = "light", hues = HUE_TOKENS) {
  const token = hues[family];
  if (!token) return null;
  let n = Number(shade);
  if (scheme === "dark") n = 1000 - n;
  if (n <= 50) return `${token}/10`;
  if (n <= 100) return `${token}/15`;
  if (n <= 200) return `${token}/25`;
  if (n <= 300) return `${token}/40`;
  if (n <= 400) return `${token}/70`;
  return token;
}

/** Joins a token that may carry an opacity with the class's own opacity modifier. */
function withOpacity(token, alpha) {
  if (!alpha) return token;
  const [name, own] = token.split("/");
  if (!own) return `${name}/${alpha}`;
  // Both have an opacity: multiply them (bg-blue-50/50 → primary/5).
  const a = Number(own) * (Number(alpha.replace(/[[\]%]/g, "")) / 100);
  return Number.isFinite(a) ? `${name}/${Math.round(a)}` : `${name}/${own}`;
}

const familyPattern = [...NEUTRALS, ...Object.keys(HUE_TOKENS)].join("|");
const utilPattern = [...COLOR_UTILS].sort((a, b) => b.length - a.length).join("|");
// variants:util-family-shade/alpha, e.g. `dark:hover:bg-zinc-900/50`, `text-white`.
const CLASS_RE = new RegExp(
  `(?<![\\w-])((?:[a-z0-9-]+:|\\[[^\\]\\s]+\\]:|@[a-z0-9-]+:)*)(!?)(${utilPattern})-(?:(${familyPattern})-(50|[1-9]00|950)|(white|black))(?:\\/(\\d{1,3}|\\[[^\\]\\s]+\\]))?(?![\\w-])`,
  "g",
);

/**
 * Rewrites Tailwind colour utilities to Dahomey tokens. `dark:` colour utilities
 * are dropped: the tokens already change with the theme.
 */
export function mapTailwindColors(code, { scheme = "light", hues = HUE_TOKENS } = {}) {
  return code.replace(CLASS_RE, (whole, variants, bang, util, family, shade, bw, alpha) => {
    if (/(^|:)dark:/.test(variants)) return "";
    const token = bw ? neutralToken(util, bw, scheme) : NEUTRALS.includes(family) ? neutralToken(util, shade, scheme) : hueToken(family, shade, scheme, hues);
    if (!token) return whole;
    return `${variants}${bang}${util}-${withOpacity(token, alpha)}`;
  });
}

/** Removes the double spaces a dropped class leaves inside class strings. */
export function tidyClassStrings(code) {
  return code.replace(/(className=|cn\(|clsx\(|cva\()?(["'`])([^"'`\n]*?)\2/g, (whole, head, q, body) => {
    if (!/ {2,}|^ | $/.test(body) || !/[a-z]-/.test(body)) return whole;
    return `${head ?? ""}${q}${body.replace(/ {2,}/g, " ").trim()}${q}`;
  });
}

// ---------------------------------------------------------------- literal colours

export function parseHex(hex) {
  let h = hex.replace("#", "");
  if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join("");
  if (h.length !== 6 && h.length !== 8) return null;
  const n = parseInt(h.slice(0, 6), 16);
  const alpha = h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, alpha };
}

export function toHsl({ r, g, b }) {
  const [R, G, B] = [r / 255, g / 255, b / 255];
  const max = Math.max(R, G, B);
  const min = Math.min(R, G, B);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === R) h = (G - B) / d + (G < B ? 6 : 0);
  else if (max === G) h = (B - R) / d + 2;
  else h = (R - G) / d + 4;
  return { h: h * 60, s, l };
}

/** The Dahomey token closest in role to a literal colour (without its alpha). */
export function tokenForColor(rgb, scheme = "light") {
  const { h, s, l: light } = toHsl(rgb);
  const l = scheme === "dark" ? 1 - light : light;
  if (s < 0.14 || light > 0.96 || light < 0.06) {
    if (l >= 0.85) return "background";
    if (l >= 0.6) return "border";
    if (l >= 0.25) return "muted-foreground";
    return "foreground";
  }
  if (h < 15 || h >= 335) return "destructive";
  if (h < 70) return "primary";
  if (h < 160) return "brand-3";
  if (h < 200) return "brand-3";
  if (h < 245) return "primary";
  return "brand-2";
}

const asVar = (token, alpha) => {
  const v = `var(--${token})`;
  return alpha >= 0.999 ? v : `color-mix(in srgb, ${v} ${Math.round(alpha * 100)}%, transparent)`;
};

/** Words a CSS value can put before a colour (`1px solid #fff`, `to right #000`). */
const CSS_WORDS = new Set(["solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset", "none", "to", "at", "in", "srgb", "oklab", "oklch", "transparent", "fill", "stroke", "color", "background", "border", "important", "and", "or", "from", "var", "rgb", "hsl", "left", "right", "top", "bottom", "center", "circle", "ellipse", "closest", "farthest", "side", "corner"]);
const HEX_RE = /(?<!href=["'`]|url\()#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g;
const RGB_RE = /\brgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*(?:[,/]\s*([\d.]+%?))?\s*\)/g;
const ARBITRARY_RE = new RegExp(`(?<![\\w-])((?:[a-z0-9-]+:)*)(${utilPattern})-\\[(#[0-9a-fA-F]{3,8})\\](?:\\/(\\d{1,3}))?(?![\\w-])`, "g");

/**
 * Rewrites literal colours: `bg-[#0a0a0a]` → `bg-foreground`, and hex or rgb()
 * values in styles, SVG attributes and CSS → `var(--token)`. Translucent black
 * and white (scrims, shadows) are left alone: they read the same in both modes.
 * Hex values in comments are not colours anyone sees and are left as they are.
 */
export function mapLiteralColors(code, { scheme = "light" } = {}) {
  // SVG markup encoded into a data: URI is an image: CSS variables do not reach it, so
  // `fill="var(--foreground)"` there paints black. Its colours stay literal.
  const kept = [];
  const guarded = code.replace(/encodeURIComponent\(\s*(['"`])[\s\S]*?\1\s*\)|(["'`])data:image\/svg\+xml[^"'`]*\2/g, (m) => `__KEPT_${kept.push(m) - 1}__`);
  return mapLiteralColorsIn(guarded, scheme).replace(/__KEPT_(\d+)__/g, (_, i) => kept[i]);
}

function mapLiteralColorsIn(code, scheme) {
  let out = code.replace(ARBITRARY_RE, (whole, variants, util, hex, alpha) => {
    if (/(^|:)dark:/.test(variants)) return "";
    const rgb = parseHex(hex);
    if (!rgb) return whole;
    const token = tokenForColor(rgb, scheme);
    const a = alpha ?? (rgb.alpha < 1 ? String(Math.round(rgb.alpha * 100)) : undefined);
    return `${variants}${util}-${a ? `${token}/${a}` : token}`;
  });
  out = mapOutsideComments(out, (chunk) =>
    chunk
      .replace(HEX_RE, (hex, at, all) => {
        // « PR #128 », « copper #c87533 »: a number or a colour named in prose, not a colour to paint.
        const word = all.slice(Math.max(0, at - 24), at).match(/(?:^|[^\w-])([A-Za-z]{2,}) $/)?.[1];
        if (word && !CSS_WORDS.has(word.toLowerCase())) return hex;
        const rgb = parseHex(hex);
        if (!rgb) return hex;
        return asVar(tokenForColor(rgb, scheme), rgb.alpha);
      })
      .replace(RGB_RE, (whole, r, g, b, a) => {
        const rgb = { r: +r, g: +g, b: +b };
        const alpha = a === undefined ? 1 : a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
        const { s } = toHsl(rgb);
        if (alpha < 1 && s < 0.14) return whole;
        return asVar(tokenForColor(rgb, scheme), alpha);
      }),
  );
  return out;
}

/** Applies `fn` to the code outside `//` and `/* *\/` comments. Strings stay in. */
export function mapOutsideComments(code, fn) {
  const parts = code.split(/(\/\*[\s\S]*?\*\/|(?<![:"'`\w])\/\/[^\n]*)/g);
  return parts.map((part, i) => (i % 2 ? part : fn(part))).join("");
}

// ---------------------------------------------------------------- fonts

const MONO = /mono|code|courier|consolas|menlo|monaco|fira|jetbrains|ibm plex mono|sf mono|source code/i;

/** Replaces the source's fonts with Dahomey's (Geist, Geist Mono). */
export function mapFonts(code) {
  return code
    .replace(/(?<![\w-])font-\[([^\]\s]+)\]/g, (whole, family) => (/^(\d+|var\()/.test(family) ? whole : MONO.test(family) ? "font-mono" : "font-sans"))
    .replace(/(fontFamily\s*:\s*)(["'`])([^"'`]+)\2/g, (whole, head, q, families) => (/var\(--font-(sans|mono)/.test(families) || /^(inherit|monospace|sans-serif)$/.test(families) ? whole : `${head}${q}${MONO.test(families) ? "var(--font-mono)" : "var(--font-sans)"}${q}`))
    .replace(/(font-family\s*:\s*)([^;}\n]+)/g, (whole, head, families) => (/var\(--font-|inherit/.test(families) ? whole : `${head}${MONO.test(families) ? "var(--font-mono)" : "var(--font-sans)"}`));
}

// ---------------------------------------------------------------- source variables

/**
 * Maps the source's own CSS variables onto Dahomey's: `var(--ns-accent)` → `var(--primary)`,
 * and the Tailwind classes generated from them (`bg-ns-accent`, `text-(--ns-accent)`).
 */
export function mapCssVars(code, vars = {}) {
  let out = code;
  for (const [from, to] of Object.entries(vars)) {
    const name = from.replace(/^--/, "");
    const target = to.replace(/^--/, "");
    const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out
      .replace(new RegExp(`var\\(--${esc}(?![\\w-])`, "g"), `var(--${target}`)
      // Read from script: getPropertyValue("--ns-accent"), style.setProperty("--ns-accent", …).
      .replace(new RegExp(`(["'\`])--${esc}(?![\\w-])`, "g"), `$1--${target}`)
      .replace(new RegExp(`(?<![\\w-])((?:${utilPattern})-)\\((--)${esc}\\)`, "g"), `$1(--${target})`)
      .replace(new RegExp(`(?<![\\w-])((?:${utilPattern})-)${esc}(?![\\w-])`, "g"), `$1${target}`);
  }
  return out;
}

// ---------------------------------------------------------------- effects to review

const EFFECTS = [
  ["gradient", /\bbg-(?:gradient-to|linear|radial|conic)-|(?:linear|radial|conic)-gradient\(|create(?:Linear|Radial|Conic)Gradient|<(?:linear|radial)Gradient/],
  ["glow", /drop-shadow-\[0_0|drop-shadow\(0 0|shadow-\[0_0_|box-shadow\s*:\s*0(?:px)? 0(?:px)? \d+px|boxShadow\s*:\s*["'`]0(?:px)? 0(?:px)? \d+px|shadow-(?:primary|brand-2|brand-3|destructive)(?:\/|\b)/i],
  ["glass", /backdrop-blur|backdrop-filter|backdropFilter/],
];

/** The forbidden decorative effects a file uses, for review. Comments do not count. */
export function detectEffects(code) {
  const live = mapOutsideComments(code, (c) => c).replace(/\/\*[\s\S]*?\*\/|(?<![:"'`\w])\/\/[^\n]*/g, "");
  return EFFECTS.filter(([, re]) => re.test(live)).map(([kind]) => kind);
}

/** Canvas and WebGL code needs real colour values, not CSS variables. */
export function drawsOnCanvas(code) {
  return /getContext\(\s*["'](?:2d|webgl2?)["']|fillStyle|strokeStyle|new THREE\.Color|gl_FragColor|ShaderMaterial/.test(code);
}

// ---------------------------------------------------------------- chart series and palette variables

/**
 * The series colours, in order. shadcn's --chart-1…5 are not Dahomey tokens: a fill of
 * `var(--chart-1)` resolves to nothing and SVG paints it black. Series take the brand
 * colours first (brand-2, brand-3), then primary, then the ink.
 */
export const SERIES = ["var(--brand-2)", "var(--brand-3)", "var(--primary)", "var(--muted-foreground)", "var(--foreground)"];

/**
 * Rewrites the chart variables (`var(--chart-2)`, `var(--chart-${i + 1})`, the
 * `fill-chart-1` classes) and Tailwind palette variables (`var(--color-red-500)`)
 * to Dahomey tokens.
 */
export function mapChartVars(code) {
  return code
    .replace(/var\(--chart-([1-5])(?:\s*,\s*var\(--[\w-]+\))?\)/g, (_, n) => SERIES[n - 1])
    .replace(/var\(--chart-\$\{([^{}]+)\}(?:\s*,\s*var\(--[\w-]+\))?\)/g, (_, expr) => `\${${JSON.stringify(SERIES)}[((${expr}) - 1 + 5) % 5]}`)
    .replace(new RegExp(`(?<![\\w-])((?:${utilPattern})-)chart-([1-5])(?![\\w-])`, "g"), (_, util, n) => `${util}${SERIES[n - 1].slice(6, -1)}`)
    .replace(/var\(--color-([a-z]+)-(50|[1-9]00|950)\)/g, (whole, family, shade) => {
      const token = NEUTRALS.includes(family) ? neutralToken("bg", shade) : hueToken(family, shade);
      if (!token) return whole;
      // The token alone: these sit in class names as often as in styles, where a color-mix() would break the class.
      return `var(--${token.split("/")[0]})`;
    });
}

/** Every mapping, in order. Canvas code keeps its literal colours (reported instead). */
export function mapTheme(code, { scheme = "light", cssVars = {}, file = "x.tsx", literals = true } = {}) {
  let out = mapChartVars(mapCssVars(code, cssVars));
  out = mapTailwindColors(out, { scheme });
  if (literals && !drawsOnCanvas(out) && !/\.json$/.test(file)) out = mapLiteralColors(out, { scheme });
  out = mapFonts(out);
  return tidyClassStrings(out);
}
