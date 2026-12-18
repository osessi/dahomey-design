// How ReactFrame files are adapted to Dahomey (used by sources/reactframe.mjs).
//
// ReactFrame components carry their own light and dark look: a `theme` prop ("dark" by default)
// picks one of two palettes (`PALETTES = { dark: {…}, light: {…} }`) or one branch of
// `isDark ? … : …`. Here:
// - `theme` follows the site's mode (kit/use-mode.ts) unless a project passes it, so the
//   component shows its dark design in dark mode and its light design in light mode;
// - each palette is mapped onto Dahomey's tokens in its own scheme (the dark palette's near-black
//   is the background, its near-white the ink), so both follow --primary, --brand-2/3, the surfaces
//   and the ten themes. Canvas and WebGL code needs real colours: its palettes stay as drawn;
// - the demo photographs (reactframe.com/demo/…) are not used: products become Dahomey's product
//   renders, people become Dahomey's bot avatars, other pictures Dahomey's own photographs.
import { mapOutsideComments, mapTailwindColors, parseHex, tidyClassStrings, toHsl, mapFonts, mapChartVars } from "../lib/theme.mjs";

// ------------------------------------------------------------------ colours

const HUE = (h) => {
  if (h < 15 || h >= 335) return "destructive";
  if (h < 70) return "primary";
  if (h < 200) return "brand-3";
  if (h < 225) return "primary";
  return "brand-2";
};

/** The Dahomey token for an opaque neutral, in the scheme the colour was drawn for. */
function neutralRole(light, scheme) {
  if (scheme === "dark") {
    if (light <= 0.05) return "background";
    if (light <= 0.085) return "surface-1";
    if (light <= 0.12) return "surface-2";
    if (light <= 0.2) return "surface-3";
    if (light <= 0.32) return "border";
    if (light <= 0.72) return "muted-foreground";
    return "foreground";
  }
  if (light >= 0.995) return "surface-1";
  if (light >= 0.955) return "background";
  if (light >= 0.92) return "surface-2";
  if (light >= 0.82) return "surface-3";
  if (light >= 0.72) return "border";
  if (light >= 0.3) return "muted-foreground";
  return "foreground";
}

const mix = (token, alpha) => (alpha >= 0.999 ? `var(--${token})` : `color-mix(in srgb, var(--${token}) ${Math.round(alpha * 1000) / 10}%, transparent)`);

/** One literal colour (r, g, b, alpha) drawn for `scheme`, as a CSS value on Dahomey's tokens, or null to keep it. */
export function tokenValue({ r, g, b, alpha = 1 }, scheme) {
  const { h, s, l } = toHsl({ r, g, b });
  // Low chroma reads as grey whatever its saturation (#f5f4f1 is paper, not a colour).
  const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
  const neutral = chroma < 0.08 || s < 0.14 || l > 0.93 || l < 0.12;
  if (neutral) {
    if (alpha < 0.999) {
      // Translucent ink (white on dark, black on light) is a tint of the text colour; the other
      // way round it is a scrim or a highlight, which reads the same in both modes.
      const ink = scheme === "dark" ? l > 0.5 : l < 0.5;
      return ink ? mix("foreground", alpha) : null;
    }
    return `var(--${neutralRole(l, scheme)})`;
  }
  return mix(HUE(h), alpha);
}

const HEX = /(?<!href=["'`]|url\(|&)#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z_-])/g;
const RGB = /\brgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})\s*(?:[,/]\s*([\d.]+%?))?\s*\)/g;

/** Copy such as « #842 » or « Order #1024 » is not a colour: a hex is read only where a colour can be. */
function colourContext(all, at) {
  const before = all.slice(Math.max(0, at - 40), at);
  // In a string that is only the colour, or after a CSS word / property.
  return /(["'`]\s*$)|([:(,]\s*$)|((?:solid|dashed|dotted|to|at|in|srgb|from|var|transparent)\s+$)|(\$\{[^}]*\}\s*$)/.test(before);
}

/** Literal colours of a piece of code, mapped for one scheme. */
export function mapLiterals(code, scheme) {
  return mapOutsideComments(code, (chunk) =>
    chunk
      .replace(HEX, (hex, at, all) => {
        if (!colourContext(all, at)) return hex;
        const rgb = parseHex(hex);
        if (!rgb) return hex;
        return tokenValue(rgb, scheme) ?? hex;
      })
      .replace(RGB, (whole, r, g, b, a) => {
        const alpha = a === undefined ? 1 : a.endsWith("%") ? parseFloat(a) / 100 : parseFloat(a);
        return tokenValue({ r: +r, g: +g, b: +b, alpha }, scheme) ?? whole;
      }),
  );
}

/** Arbitrary Tailwind colours (`bg-[#0a0a0a]/40`) for one scheme: a token class. */
function mapArbitrary(code, scheme) {
  return code.replace(/(?<![\w-])((?:[a-z0-9-]+:)*)(bg|text|border(?:-[trblxyse])?|fill|stroke|ring|outline|divide|from|via|to|decoration|caret|accent|placeholder)-\[(#[0-9a-fA-F]{3,8})\](?:\/(\d{1,3}))?(?![\w-])/g, (whole, variants, util, hex, a) => {
    const rgb = parseHex(hex);
    if (!rgb) return whole;
    const alpha = a ? Number(a) / 100 : rgb.alpha;
    const value = tokenValue({ ...rgb, alpha }, scheme);
    if (!value) return whole;
    const token = value.match(/var\(--([\w-]+)\)/)[1];
    return `${variants}${util}-${token}${alpha < 0.999 ? `/${Math.round(alpha * 100)}` : ""}`;
  });
}

/**
 * A list of series colours (`["#fb923c", "#f59e0b", "#fdba74"]`) keeps its series apart: once
 * mapped, a token met again takes the next unused one.
 */
const SERIES_ORDER = ["primary", "brand-2", "brand-3", "muted-foreground", "foreground", "destructive"];
function mapSeries(code, scheme) {
  return code.replace(/\[\s*((?:["'](?:#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))["']\s*,\s*)+["'](?:#[0-9a-fA-F]{3,8}|rgba?\([^)]*\))["']\s*,?\s*)\]/g, (whole, body) => {
    const items = [...body.matchAll(/["']([^"']+)["']/g)].map((m) => m[1]);
    const used = new Set();
    const out = items.map((c) => {
      const mapped = mapLiterals(`"${c}"`, scheme).slice(1, -1);
      const token = mapped.match(/var\(--([\w-]+)\)/)?.[1];
      if (!token) return mapped;
      if (!used.has(token)) {
        used.add(token);
        return mapped;
      }
      const next = SERIES_ORDER.find((t) => !used.has(t)) ?? token;
      used.add(next);
      return mapped.replace(`var(--${token})`, `var(--${next})`);
    });
    return `[${out.map((c) => JSON.stringify(c)).join(", ")}]`;
  });
}

/** Everything colour in a piece of code, for one scheme. */
export function mapScheme(code, scheme) {
  return mapLiterals(mapArbitrary(mapTailwindColors(mapSeries(code, scheme), { scheme }), scheme), scheme);
}

/** The text between an opening bracket at `start` and its match (strings and comments skipped). */
export function matchBracket(code, start) {
  const open = code[start];
  const close = { "{": "}", "(": ")", "[": "]" }[open];
  let depth = 0;
  for (let i = start; i < code.length; i++) {
    const c = code[i];
    if (c === '"' || c === "'" || c === "`") {
      i = skipString(code, i);
      continue;
    }
    if (c === "/" && code[i + 1] === "/") {
      i = code.indexOf("\n", i);
      if (i < 0) return -1;
      continue;
    }
    if (c === "/" && code[i + 1] === "*") {
      i = code.indexOf("*/", i) + 1;
      continue;
    }
    if (c === open) depth++;
    else if (c === close && --depth === 0) return i;
  }
  return -1;
}

function skipString(code, i) {
  const q = code[i];
  for (let j = i + 1; j < code.length; j++) {
    if (code[j] === "\\") {
      j++;
      continue;
    }
    if (q === "`" && code[j] === "$" && code[j + 1] === "{") {
      j = matchBracket(code, j + 1);
      continue;
    }
    if (code[j] === q) return j;
  }
  return code.length;
}

/**
 * Palettes keyed by mode (`dark: {…}`, `light: {…}`, `isDark ? {…} : {…}`) and ternaries on the
 * mode (`isDark ? "#fff" : "#0a0a0a"`, `theme === "dark" ? "bg-white/10" : "bg-black/5"`): each
 * side is mapped in its own scheme. Returns the code with those parts replaced.
 */
export function mapModeParts(code) {
  const parts = []; // [start, end, scheme]
  // Object keys.
  for (const m of code.matchAll(/(?<![\w.$-])["']?(dark|light)["']?\s*:\s*\{/g)) {
    const open = m.index + m[0].length - 1;
    const end = matchBracket(code, open);
    if (end > 0) parts.push([open, end + 1, m[1]]);
  }
  // Ternaries on the mode: COND ? A : B, where COND names dark or light.
  const COND = /(\b(?:isDark|dark|isLight|light|darkMode|theme\s*===?\s*["'](?:dark|light)["']|mode\s*===?\s*["'](?:dark|light)["']|t\s*===?\s*["'](?:dark|light)["'])\)?)\s*\?\s*/g;
  for (const m of code.matchAll(COND)) {
    const firstScheme = /light/i.test(m[1]) ? "light" : "dark";
    const other = firstScheme === "dark" ? "light" : "dark";
    const a = readOperand(code, m.index + m[0].length);
    if (!a) continue;
    const colon = code.slice(a.end).match(/^\s*:\s*/);
    if (!colon) continue;
    const b = readOperand(code, a.end + colon[0].length);
    if (!b) continue;
    parts.push([a.start, a.end, firstScheme], [b.start, b.end, other]);
  }
  // Apply from the end, skipping parts nested in one already mapped.
  parts.sort((x, y) => x[0] - y[0] || y[1] - x[1]);
  const top = [];
  for (const p of parts) if (!top.some((t) => p[0] >= t[0] && p[1] <= t[1])) top.push(p);
  let out = code;
  for (const [start, end, scheme] of top.sort((x, y) => y[0] - x[0])) out = out.slice(0, start) + mapScheme(out.slice(start, end), scheme) + out.slice(end);
  return out;
}

/** A string literal or an object/array literal at `i` (after spaces): its bounds. */
function readOperand(code, i) {
  while (/\s/.test(code[i])) i++;
  const c = code[i];
  if (c === '"' || c === "'" || c === "`") return { start: i, end: skipString(code, i) + 1 };
  if (c === "{" || c === "[") {
    const end = matchBracket(code, i);
    return end > 0 ? { start: i, end: end + 1 } : null;
  }
  return null;
}

// ------------------------------------------------------------------ theme follows the site's mode

export const USE_MODE_KIT = `"use client";

import { useSyncExternalStore } from "react";

export type Mode = "dark" | "light";

/** The page's mode: Dahomey's data-theme, else a \`dark\` class, else the system setting. */
function read(): Mode {
  const root = document.documentElement;
  const attr = root.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  if (root.classList.contains("dark")) return "dark";
  if (root.classList.contains("light")) return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    media.removeEventListener("change", onChange);
  };
}

/** The theme a component draws with: the one it is given, else the page's mode. */
export function useMode<T extends string = Mode>(given?: T): T | Mode {
  const mode = useSyncExternalStore(subscribe, read, () => "dark" as Mode);
  return given ?? mode;
}
`;

/**
 * A component whose \`theme\` prop defaults to "dark" or "light" follows the page's mode instead:
 * \`{ theme = "dark" }\` → \`{ theme: themeProp }\` and \`const theme = useMode(themeProp);\` first
 * in its body. Returns { code, used }.
 */
export function followMode(code) {
  let out = code;
  let used = false;
  for (;;) {
    const m = /(?<![\w.])theme\s*=\s*(["'])(dark|light)\1(?=\s*[,}])/.exec(out);
    if (!m) break;
    // The parameter list that holds it, then the function body after it.
    const open = enclosingParen(out, m.index);
    const close = open >= 0 ? matchBracket(out, open) : -1;
    let body = close > 0 ? out.slice(close + 1).search(/\S/) + close + 1 : -1;
    if (body > 0 && out[body] === ":") body = findBodyAfterType(out, body);
    if (body > 0 && out.slice(body, body + 2) === "=>") body = out.slice(body + 2).search(/\S/) + body + 2;
    if (body < 0 || out[body] !== "{") {
      // Not a function we can rewrite: leave the default, mark it so the loop moves on.
      out = `${out.slice(0, m.index)}theme /*keep*/= ${m[1]}${m[2]}${m[1]}${out.slice(m.index + m[0].length)}`;
      continue;
    }
    out = `${out.slice(0, body + 1)}\n  const theme = useMode(themeProp);${out.slice(body + 1)}`;
    // Defaults after it that read the theme read the prop (hooks cannot run in a parameter list).
    const params = out.slice(m.index + m[0].length, close).replace(/(?<![\w.$])theme(?![\w$]|\s*[?]?:)/g, `(themeProp ?? "${m[2]}")`);
    out = `${out.slice(0, m.index)}theme: themeProp${params}${out.slice(close)}`;
    used = true;
  }
  out = out.replace(/theme \/\*keep\*\/= /g, "theme = ");
  if (used) out = out.replace(/^((?:["']use client["'];?\s*\n)?)/, `$1import { useMode } from "@/kit/use-mode";\n`);
  return { code: out, used };
}

/** The `(` of the parameter list around position `at`, or -1. */
function enclosingParen(code, at) {
  let depth = 0;
  for (let i = at; i >= 0; i--) {
    const c = code[i];
    if (c === ")" || c === "}" || c === "]") depth++;
    else if (c === "(" || c === "{" || c === "[") {
      if (depth === 0 && c === "(") return i;
      if (depth > 0) depth--;
    }
  }
  return -1;
}

/** After `): Type`, the `{` that opens the body. */
function findBodyAfterType(code, colon) {
  let i = colon + 1;
  let depth = 0;
  for (; i < code.length; i++) {
    const c = code[i];
    if (c === "<" || c === "(" || c === "[") depth++;
    else if (c === ">" || c === ")" || c === "]") depth--;
    else if (c === "{" && depth <= 0) {
      // `{` after `=>` or right after the type: the body (an object type would follow `:` directly).
      if (/=>\s*$/.test(code.slice(colon, i)) || /[\w>\]]\s*$/.test(code.slice(colon, i))) return i;
    }
  }
  return -1;
}

// ------------------------------------------------------------------ pictures

/** ReactFrame's demo products → Dahomey's product renders (and the product's name in the copy). */
const PRODUCTS = {
  "insulated-water-bottle": "jar",
  "laptop-stand": "laptop",
  "minimal-watch": "watch",
  "wireless-earbuds": "headphones",
  "running-shoes": "stool",
  shoe: "stool",
  "watch-4": "watch",
  notebook: "camera",
  headphones: "headphones",
  watch: "watch",
  "watch-1": "watch",
  "watch-2": "watch",
  "watch-3": "watch",
  bottle: "jar",
  stand: "laptop",
  backpack: "calabash",
  earbuds: "speaker",
  lamp: "plant",
  keyboard: "controller",
  mug: "cup",
  camera: "camera",
};
const BOTS = ["android", "blob", "capsule", "cube", "drone", "kinetic", "monitor", "orb"];
const PHOTOS = [
  "photos/ganvie-lac.webp", "photos/kente-bandes.webp", "photos/cotonou-plage.webp", "photos/ganvie-maison.webp", "photos/ouidah-fresque.webp",
  "photos/abomey-bougainvillier.webp", "photos/kente-metier.webp", "photos/ganvie-mangrove.webp", "photos/cotonou-fleurs.webp", "photos/ouidah-tata.webp",
  "photos/kente-motifs.webp", "photos/ganvie-pirogue.webp", "photos/kente-palmier.webp", "photos/ouidah-boutique.webp", "photos/kente-tafi.webp",
  "photos/ganvie-restaurant.webp", "photos/pervenche.webp", "photos/kente-variete.webp",
];
/** Photographs of people in ReactFrame's demo set (by file number): they become bot avatars. */
const PORTRAITS = new Set([38, 39, 40, 41, 42, 43, 44, 45, 46, 49, 50, 51, 52, 53, 54, 55, 112]);

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** The Dahomey picture for one of ReactFrame's demo paths. */
export function pictureFor(path) {
  const name = path.replace(/^.*\//, "").replace(/\.\w+$/, "");
  if (PRODUCTS[name]) return `/demo-media/produits/${PRODUCTS[name]}.webp`;
  const n = Number(name.replace(/[a-z]$/, ""));
  if (Number.isFinite(n) && PORTRAITS.has(n)) return `/demo-media/avatars/bot-${BOTS[hash(name) % BOTS.length]}.webp`;
  return `/demo-media/${PHOTOS[hash(path) % PHOTOS.length]}`;
}

/** Every `/demo/…` picture swapped. A template path (`/demo/${n}.webp`) cycles through the photographs. */
export function swapDemoPictures(code) {
  let out = code;
  // Folder constants (`const L = "/demo/blocks/product-list"; … \`${L}/lamp.webp\``) are inlined first.
  for (const [, name, dir] of code.matchAll(/const (\w+) = "(\/demo\/[\w./-]+)";/g)) {
    out = out.replace(new RegExp(`\`\\$\\{${name}\\}\\/([\\w.-]+\\.(?:webp|jpe?g|png))\``, "g"), (whole, file) => JSON.stringify(`${dir}/${file}`));
  }
  // Stock photographs from image CDNs become Dahomey's own photographs.
  out = out.replace(/https:\/\/(?:images\.unsplash\.com|plus\.unsplash\.com|images\.pexels\.com|picsum\.photos)\/[^"'`\s)]*/g, (url) => `/demo-media/${PHOTOS[hash(url) % PHOTOS.length]}`);
  return out
    .replace(/(["'`])\/demo\/([\w./-]+?\.(?:webp|jpe?g|png|avif))\1/g, (whole, q, path) => `${q}${pictureFor(path)}${q}`)
    .replace(/`\/demo\/\$\{([^}]+)\}\.webp`/g, (whole, expr) => `[${PHOTOS.map((p) => JSON.stringify(`/demo-media/${p}`)).join(", ")}][Math.abs(Number(${expr}) || 0) % ${PHOTOS.length}]`);
}

/** Demo videos (stock footage): the item cannot keep them. */
export const demoVideo = (code) => /\/demo\/[\w./-]+\.(?:mp4|webm|mov)/.test(code);

// ------------------------------------------------------------------ house style

/** Radii above 12 px come down to 12 (pills and circles stay). */
export function capRadii(code) {
  return code
    .replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-(?:2xl|3xl|4xl)(?![\w-])/g, "$1-xl")
    .replace(/(?<![\w-])((?:[\w-]+:)*rounded(?:-[trblse]{1,2})?)-\[(\d+(?:\.\d+)?)px\](?![\w-])/g, (whole, util, px) => (Number(px) > 12 && Number(px) < 60 ? `${util}-xl` : whole))
    .replace(/(\bborderRadius\s*:\s*)(\d+(?:\.\d+)?)(?=\s*[,}\n])/g, (whole, head, px) => (Number(px) > 12 && Number(px) < 60 ? `${head}12` : whole));
}

/** The source's theme names onto Dahomey's (`paper`, `ink` and the shared shadow token). */
export function mapSourceTokens(code) {
  return code
    // Arbitrary font classes (`[font-family:Inter,…]`) become Dahomey's families.
    .replace(/(?<![\w-])((?:[\w-]+:)*)\[font-family:([^\]\s]+)\](?![\w-])/g, (whole, variants, families) => `${variants}${/mono|code|courier|menlo|consolas/i.test(families) ? "font-mono" : "font-sans"}`)
    .replace(/(["'`])var\(--shadow-soft\)\1/g, '"none"')
    .replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|text|border|fill|stroke|ring))-paper(?![\w-])/g, "$1-background")
    .replace(/(?<![\w-])((?:[\w-]+:)*(?:bg|text|border|fill|stroke|ring))-ink(?![\w-])/g, "$1-foreground")
    .replace(/(?<![\w-])ease-signature(?![\w-])/g, "ease-[cubic-bezier(0.16,1,0.3,1)]");
}

/**
 * A colour with a hex alpha appended in a template (`${p.accent}22`) breaks once the colour is a
 * CSS variable: it becomes `color-mix(in srgb, ${p.accent} 13%, transparent)`.
 */
export function alphaSuffixes(code) {
  return code.replace(/\$\{([^{}`]+)\}([0-9a-fA-F]{2})(?![0-9a-zA-Z_-])/g, (whole, expr, hh) => `color-mix(in srgb, \${${expr}} ${Math.round((parseInt(hh, 16) / 255) * 1000) / 10}%, transparent)`);
}

/**
 * Drop shadows and glows go (house style): in a `boxShadow` / `box-shadow` value, every layer
 * with a blur of 4px or more is removed; hairline rings (`0 0 0 1px …`, inset lines) stay.
 */
export function stripShadows(code) {
  const clean = (value) => {
    const layers = value.split(/,(?![^()]*\))/);
    const kept = layers.filter((l) => {
      const nums = [...l.matchAll(/(-?\d*\.?\d+)(px)?/g)].map((m) => Number(m[1]));
      const blur = /\binset\b/.test(l) ? 0 : (nums[2] ?? 0);
      return blur < 4;
    });
    return kept.length ? kept.join(",").trim() : "none";
  };
  return code
    // Palette entries that hold a shadow or a glow.
    .replace(/(\b\w*(?:[sS]hadow|[gG]low)\w*\s*:\s*)(["'])([^"']*)\2/g, (whole, head, q, value) => {
      if (/^boxShadow/.test(head)) return whole;
      if (/\d+px/.test(value)) return `${head}${q}${clean(value)}${q}`;
      if (/glow/i.test(head) && /var\(--|#|rgb/.test(value)) return `${head}${q}transparent${q}`;
      return whole;
    })
    .replace(/(\bboxShadow\s*:\s*)(["'`])([^"'`]*)\2/g, (whole, head, q, value) => (/\$\{/.test(value) && q === "`" ? `${head}${q}${clean(value)}${q}` : `${head}${q}${clean(value)}${q}`))
    .replace(/(box-shadow\s*:\s*)([^;"'`}]+)/g, (whole, head, value) => `${head}${clean(value)}`);
}

/** The whole colour pass for a file that is not drawn on a canvas. */
export function themeFile(code) {
  let out = alphaSuffixes(mapModeParts(code));
  // What is left is drawn for one look: the light one in a component that has both, else
  // ReactFrame's default, dark.
  out = mapScheme(out, /\btheme\b|isDark|PALETTES/.test(code) ? "light" : "dark");
  out = mapChartVars(out);
  out = mapFonts(out);
  return tidyClassStrings(out);
}
