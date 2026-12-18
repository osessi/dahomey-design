// Space UI's free avatar generators (MIT): the 21 styles of @usespaceui/avatars and the squishy
// avatars of @usespaceui/squishmoji, renamed « moelleux » (the original name echoes a toy brand).
// Not a shadcn registry: both libraries are read from their repositories, pinned. No Space UI Pro
// component is imported.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchText } from "../lib/fetch.mjs";

const REPOS = {
  avatars: "3dbf510565a753b8829331e5a071203a3e08ef1e",
  squishmoji: "23b55e6d1a0cca8041b43be49162b29d8e34b1d8",
};
const cache = join(dirname(fileURLToPath(import.meta.url)), "../.cache/spaceui/repo");

const FAMILIES = {
  gradient: ["lumina", "shaula", "singularity", "triton", "solar-flare", "titan", "glass"],
  fluid: ["splash", "astronaut", "ghost", "bot", "glitch", "animals"],
  classic: ["pebble", "invader", "grunge", "bored", "doodle", "squiggle"],
  paletteless: ["critter", "kendo"],
};
const titleCase = (s) => s.replace(/(^|-)(\w)/g, (_, d, c) => (d ? " " : "") + c.toUpperCase());

async function repoFiles(fetcher, repo) {
  const tree = await fetcher.getJson(`https://api.github.com/repos/usespaceui/${repo}/git/trees/${REPOS[repo]}?recursive=1`);
  const paths = tree.tree.map((t) => t.path).filter((p) => /^src\/.+\.(ts|tsx)$/.test(p));
  return Promise.all(
    paths.map(async (p) => ({
      path: `${repo}/${p}`,
      type: "registry:lib",
      content: await fetchText(`https://raw.githubusercontent.com/usespaceui/${repo}/${REPOS[repo]}/${p}`, cache),
    })),
  );
}


/**
 * Security patches, applied to the upstream files (each must apply, or the import stops):
 * markup handed to dangerouslySetInnerHTML never carries a caller's raw string.
 *   - moelleux: `size` was written into the SVG string; now validated, and only ever used
 *     to size the wrapper with a style, the SVG filling it at 100%.
 *   - avatars: invalid size, colours or effect made the component throw; now they fall back
 *     to the defaults (the library already validates and escapes what reaches the markup).
 */
const SAFE_SIZE = `
/** A size safe to use in markup or styles: a finite number, or a length like "64", "4rem", "50%". */
export const SAFE_SIZE_PATTERN = /^\\d+(\\.\\d+)?(px|em|rem|%)?$/;
export function safeSize(size: unknown, fallback: number): number | string {
  if (typeof size === "number") return Number.isFinite(size) && size > 0 ? size : fallback;
  if (typeof size === "string" && SAFE_SIZE_PATTERN.test(size)) return size;
  return fallback;
}
/** A colour safe to use in markup: hex, or rgb()/hsl()/oklch() with plain numbers only. */
export const SAFE_COLOR_PATTERN = /^(#[\\da-f]{3,4}|#[\\da-f]{6}|#[\\da-f]{8}|(rgb|rgba|hsl|hsla|oklch)\\(\\s*-?[\\d.]+%?(\\s*[,\\s/]\\s*-?[\\d.]+%?(deg)?){2,3}\\s*\\))$/i;
export const isSafeColor = (value: unknown): value is string => typeof value === "string" && SAFE_COLOR_PATTERN.test(value.trim());
`;

const PATCHES = {
  "moelleux/core/svg.ts": [["export function escapeXml(", `${SAFE_SIZE}\nexport function escapeXml(`]],
  "moelleux/core/render.ts": [
    ['import { format, stableId, escapeXml } from "./svg";', 'import { format, stableId, escapeXml, safeSize } from "./svg";'],
    [
      '  const size = requestedSize\n    ? ` width="${requestedSize}" height="${requestedSize}"`\n    : "";',
      '  // Only a validated size reaches the markup (a raw string could inject attributes).\n  const checked = requestedSize === undefined ? undefined : safeSize(requestedSize, 0);\n  const size = checked ? ` width="${checked}" height="${checked}"` : "";',
    ],
  ],
  "moelleux/react/Avatar.tsx": [
    ['import { renderLayout } from "../core/render";', 'import { renderLayout } from "../core/render";\nimport { safeSize } from "../core/svg";'],
    [
      '  let svg = renderLayout(layout, {\n    seed,\n    backgroundStyle,\n    ...(typeof size === "number" ? { size } : {}),\n  });\n  if (typeof size === "string") {\n    svg = svg.replace("<svg ", `<svg width="${size}" height="${size}" `);\n  }',
      '  // The size never enters the markup: it sizes the wrapper, and the SVG fills it.\n  const box = safeSize(size, DEFAULT_VALUE.size);\n  let svg = renderLayout(layout, { seed, backgroundStyle });\n  svg = svg.replace("<svg ", \'<svg width="100%" height="100%" \');',
    ],
    [
      '        display: "inline-block",\n        lineHeight: 0,',
      '        display: "inline-block",\n        lineHeight: 0,\n        width: box,\n        height: box,',
    ],
    ['        style={{ display: "block", pointerEvents: "none" }}', '        style={{ display: "block", width: "100%", height: "100%", pointerEvents: "none" }}'],
  ],
  "avatars/react/Avatar.tsx": [
    ["import { DEFAULT_AVATAR_VARIANT } from '../types'", "import { AvatarEffect as Effects, DEFAULT_AVATAR_VARIANT } from '../types'\n\nconst HEX = /^#(?:[\\da-f]{3}|[\\da-f]{4}|[\\da-f]{6}|[\\da-f]{8})$/i"],
    [
      "    return createAvatar({\n      name,\n      variant,\n      colors,\n      size,\n      circle,\n      effect,\n      animate,\n      uid: reactId,\n    })",
      "    // Invalid input falls back to the defaults instead of throwing during render.\n    const safeColors = Array.isArray(colors) && colors.length === 5 && colors.every((c) => typeof c === 'string' && HEX.test(c)) ? colors : undefined\n    const safeSize = typeof size === 'number' && Number.isFinite(size) && size >= 1 && size <= 4096 ? size : 64\n    const safeEffect = (Object.values(Effects) as string[]).includes(effect as string) ? effect : 'none'\n    return createAvatar({\n      name: typeof name === 'string' ? name.slice(0, 256) : undefined,\n      variant,\n      colors: safeColors,\n      size: safeSize,\n      circle: circle === true,\n      effect: safeEffect,\n      animate: animate === true,\n      uid: reactId,\n    })",
    ],
  ],
};

function patch(code, rel) {
  for (const [from, to] of PATCHES[rel] ?? []) {
    if (!code.includes(from)) throw new Error(`spaceui: security patch does not apply to ${rel}: ${from.slice(0, 60)}`);
    code = code.replace(from, to);
  }
  return code;
}

export default {
  id: "spaceui",
  prefix: "spaceui",
  name: "Space UI avatars",
  homepage: "https://www.spaceui.one/tools/avatars",
  registryUrl: "https://github.com/usespaceui/avatars",
  licence: {
    spdx: "MIT",
    copyright: "Copyright (c) 2026 Space UI",
    url: "https://github.com/usespaceui/avatars",
    thirdParty: [
      `- Source: https://www.spaceui.one/tools/avatars (repositories https://github.com/usespaceui/avatars at ${REPOS.avatars.slice(0, 7)} and https://github.com/usespaceui/squishmoji at ${REPOS.squishmoji.slice(0, 7)}).`,
      "- Licence: MIT, LICENSE files of both repositories (« MIT License  Copyright (c) 2026 Space UI »). Only these two free, MIT libraries; no Space UI Pro component.",
      "- Used in: `registry/dahomey/spaceui/`, installed into `components/dahomey/spaceui/`.",
      "- Changes: Dahomey paths; squishmoji renamed « moelleux » in names, files and exports.",
      "",
      "MIT License. Copyright (c) 2026 Space UI. Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.",
    ].join("\n"),
  },
  async loadIndex({ fetcher }) {
    const [avatars, squish] = await Promise.all([repoFiles(fetcher, "avatars"), repoFiles(fetcher, "squishmoji")]);
    return {
      items: [
        {
          name: "avatar",
          type: "registry:ui",
          title: "Generated avatar",
          description: "Deterministic SVG avatars from a name, in 21 styles across four families (gradient, fluid, classic, paletteless). Palettes from @usespaceui/gradients (MIT).",
          dependencies: ["@usespaceui/gradients"],
          // The React entry first: it is what the preview renders.
          files: [...avatars.filter((f) => f.path.endsWith("react/Avatar.tsx")), ...avatars.filter((f) => !f.path.endsWith("react/Avatar.tsx"))],
        },
        {
          name: "squishmoji",
          type: "registry:ui",
          title: "Squishmoji",
          description: "Squishy procedural SVG avatars that breathe, look around and react to hover and click, from a seed. 21 body shapes, 22 expressions.",
          dependencies: ["@usespaceui/gradients"],
          files: [...squish.filter((f) => f.path.endsWith("react/Avatar.tsx")), ...squish.filter((f) => !f.path.endsWith("react/Avatar.tsx"))],
        },
      ],
    };
  },
  exportName: () => "Avatar",
  transformFile: (code, { rel }) => patch(code, rel),
  rel: (file) => file.path.replace(/^(\w+)\/src\//, "$1/"),
  renames: { squishmoji: "moelleux" },
  transformSource: (code) =>
    code
      .replace(/squishmoji/g, "moelleux")
      .replace(/Squishmoji/g, "Moelleux")
      .replace(/SQUISHMOJI/g, "MOELLEUX")
      // Upstream reads a `colors` it never declares nor uses (a type error under strict mode): dropped.
      .replace("  instanceId,\n  colors,\n  ariaLabel = 'Avatar',", "  instanceId,\n  ariaLabel = 'Avatar',"),
  scheme: "light",
  keepLiteralColors: true,
  page: {
    route: "avatars-generes",
    title: "Avatars générés",
    section: "avatars",
    icon: "avatarGen",
    lead: "styles d'avatars générés à partir d'un nom : toujours le même visage pour la même personne, en SVG, sans dépendance ni image à héberger.",
  },
  preview: { size: "sm", props: { size: 96 }, detailProps: { size: 220 } },
  categories: { moelleux: "Moelleux", gradient: "Dégradés", fluid: "Fluides", classic: "Classiques", paletteless: "Sans palette" },
  category: (item) => (item.name === "squishmoji" ? "moelleux" : "classic"),
  expand(item) {
    const names = ["Afi", "Kossi", "Sêssi", "Mawu", "Ayaba", "Dossou"];
    if (item.name === "squishmoji")
      return ["circle", "cat", "ghost", "bot", "flower", "cloud"].map((shape, i) => ({
        slug: `moelleux-${shape}`,
        title: `Moelleux ${titleCase(shape).toLowerCase()}`,
        category: "moelleux",
        props: { seed: names[i], shape, expression: "happy", animOnHover: true },
      }));
    return Object.entries(FAMILIES).flatMap(([family, variants]) =>
      variants.map((variant, i) => ({ slug: variant, title: titleCase(variant), category: family, props: { name: names[i % names.length], variant, circle: true } })),
    );
  },
  reportNotes: [
    "One registry item per library (spaceui-avatar, spaceui-moelleux); the catalogue shows each style as its own entry, all installing the same item.",
    "The gradient family draws soft gradients by design (it is its whole look): flagged for review rather than kept silently.",
    "Palettes are generated from the name (five colours per person), not from the theme: an avatar keeps its colours across themes, which is the point of an identity avatar.",
  ],
  exclude: {},
};
