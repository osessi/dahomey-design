/*
 * Third-party SVG, made safe to serve, inline and turn into JSX: SVGO first
 * (scripts, event handlers, metadata and editor data removed, xlink:href made
 * href, every id and class prefixed), then a strict allowlist. A file with an
 * element, a reference or a style outside the allowlist is refused, never
 * patched: the caller leaves it out and counts it.
 */
import * as csstree from "css-tree";
import { optimize } from "svgo";

export class RefusedSvg extends Error {}

/** Elements a logo or a flag may use. Anything else (script, foreignObject, a, iframe…) refuses the file. */
export const ELEMENTS = new Set([
  "svg", "g", "defs", "symbol", "use", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon",
  "linearGradient", "radialGradient", "stop", "clipPath", "mask", "pattern", "marker", "image", "text", "tspan", "textPath", "style",
  "filter", "feBlend", "feColorMatrix", "feComponentTransfer", "feComposite", "feConvolveMatrix", "feDiffuseLighting",
  "feDisplacementMap", "feDistantLight", "feDropShadow", "feFlood", "feFuncA", "feFuncB", "feFuncG", "feFuncR",
  "feGaussianBlur", "feMerge", "feMergeNode", "feMorphology", "feOffset", "fePointLight", "feSpecularLighting",
  "feSpotLight", "feTile", "feTurbulence",
]);

/** Embedded rasters only, in a few plain formats: never a URL that the browser would fetch. */
const DATA_IMAGE = /^data:image\/(png|jpeg|gif|webp);base64,[a-z0-9+/=\s]+$/i;

/** The only url() a value may hold: a whole-value reference to an id of the same file. */
const LOCAL_URL = /^url\(\s*(['"]?)#[\p{L}\p{N}_-]+\1\s*\)$/u;

/** Functions that fetch or embed something. */
const FETCHING = /(url|image|image-set|-webkit-image-set|src|cross-fade|element|paint)\s*\(/i;

/**
 * Any attribute or CSS value. Fails closed: a backslash (an escape the checks
 * could read differently from the browser) refuses it, and so does any
 * fetching function unless the whole value is a local `url(#id)`.
 */
export function checkValue(value, where) {
  if (value.includes("\\")) throw new RefusedSvg(`backslash in ${where}`);
  if (/javascript\s*:|vbscript\s*:|expression\s*\(|-moz-binding|behavior\s*:/i.test(value)) throw new RefusedSvg(`script in ${where}`);
  if (FETCHING.test(value) && !LOCAL_URL.test(value.trim())) throw new RefusedSvg(`url or image function in ${where}`);
}

/** CSS properties a logo or a flag may style: presentation properties only. */
export const CSS_PROPERTIES = new Set([
  "fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit",
  "stroke-dasharray", "stroke-dashoffset", "stroke-opacity", "opacity", "clip-path", "clip-rule", "mask", "mask-type",
  "color", "display", "visibility", "overflow", "stop-color", "stop-opacity", "flood-color", "flood-opacity", "lighting-color",
  "color-interpolation", "color-interpolation-filters", "font-family", "font-size", "font-weight", "font-style",
  "font-variant", "font-stretch", "letter-spacing", "word-spacing", "text-anchor", "dominant-baseline", "alignment-baseline",
  "baseline-shift", "text-decoration", "white-space", "isolation", "mix-blend-mode", "paint-order", "vector-effect",
  "shape-rendering", "image-rendering", "text-rendering", "transform", "transform-origin", "transform-box",
  "enable-background", "filter", "marker", "marker-start", "marker-mid", "marker-end",
]);

/** Functions a CSS value may call. */
const CSS_FUNCTIONS = new Set(["url", "rgb", "rgba", "hsl", "hsla", "matrix", "translate", "scale", "rotate", "skewx", "skewy"]);

/** Simple selectors only: types, classes, ids and their combinations. */
const SELECTOR_NODES = new Set(["SelectorList", "Selector", "TypeSelector", "ClassSelector", "IdSelector", "Combinator"]);

function checkDeclaration(decl, where) {
  const property = decl.property.toLowerCase();
  if (!CSS_PROPERTIES.has(property)) throw new RefusedSvg(`CSS property ${decl.property} in ${where}`);
  checkValue(csstree.generate(decl.value), `${property} in ${where}`);
  csstree.walk(decl.value, (node) => {
    if (node.type === "Url" && !/^#[\p{L}\p{N}_-]+$/u.test(node.value)) throw new RefusedSvg(`url() in ${where}`);
    if (node.type === "Function" && !CSS_FUNCTIONS.has(node.name.toLowerCase())) throw new RefusedSvg(`${node.name}() in ${where}`);
    if (node.type === "Raw") throw new RefusedSvg(`unparsed CSS in ${where}`);
  });
}

/**
 * CSS of a <style> or a style attribute, parsed with css-tree and walked:
 * no at-rule, simple selectors, allowlisted properties, local urls only.
 */
function checkCss(css, where, context = "stylesheet") {
  if (css.includes("\\")) throw new RefusedSvg(`backslash in ${where}`);
  if (/<\/|<!--|-->/.test(css)) throw new RefusedSvg(`markup in ${where}`);
  const ast = csstree.parse(css, {
    context,
    parseValue: true,
    onParseError: (error) => {
      throw new RefusedSvg(`unparsable CSS in ${where} (${error.message})`);
    },
  });
  csstree.walk(ast, {
    enter(node) {
      if (node.type === "Atrule") throw new RefusedSvg(`@${node.name} in ${where}`);
      if (node.type === "Raw") throw new RefusedSvg(`unparsed CSS in ${where}`);
      if (node.type === "Rule") {
        csstree.walk(node.prelude, (sel) => {
          if (!SELECTOR_NODES.has(sel.type)) throw new RefusedSvg(`selector ${sel.type} in ${where}`);
        });
      }
      if (node.type === "Declaration") checkDeclaration(node, where);
    },
  });
}

/**
 * Layout declarations some exported files carry on their root or shapes
 * (flex, width, margin, transition, editor properties…) do nothing to the
 * drawing: they are removed, after a strict parse, before the allowlist checks
 * what is left. A style that does not parse cleanly, or holds a backslash, is
 * left as it is, and the allowlist refuses it.
 */
const dropLayoutStyles = {
  name: "dahomeyDropLayoutStyles",
  fn: () => ({
    element: {
      enter(node) {
        const style = node.attributes.style;
        if (style === undefined || style.includes("\\")) return;
        let ast;
        try {
          ast = csstree.parse(style, {
            context: "declarationList",
            onParseError: () => {
              throw new Error("parse");
            },
          });
        } catch {
          return;
        }
        ast.children = ast.children.filter(
          (decl) => decl.type !== "Declaration" || CSS_PROPERTIES.has(decl.property.toLowerCase()) || !/^-?[a-z][a-z-]*$/i.test(decl.property),
        );
        const kept = csstree.generate(ast);
        if (kept) node.attributes.style = kept;
        else delete node.attributes.style;
      },
    },
  }),
};

const allowlist = {
  name: "dahomeyAllowlist",
  fn: () => ({
    element: {
      enter(node) {
        if (!ELEMENTS.has(node.name)) throw new RefusedSvg(`element <${node.name}>`);
        for (const [key, value] of Object.entries(node.attributes)) {
          const name = key.toLowerCase();
          if (name.startsWith("on")) throw new RefusedSvg(`event handler ${key}`);
          if (name === "href" || name === "xlink:href") {
            const ok = value.startsWith("#") || (node.name === "image" && DATA_IMAGE.test(value));
            if (!ok) throw new RefusedSvg(`reference ${value.slice(0, 40)} on <${node.name}>`);
          } else if (name === "style") {
            checkValue(value, `<${node.name} style>`);
            checkCss(value, `<${node.name} style>`, "declarationList");
          } else checkValue(value, `${key} on <${node.name}>`);
        }
        if (node.name === "style") {
          const css = node.children.map((c) => ("value" in c ? c.value : "")).join("");
          checkValue(css.replace(/url\(\s*(['"]?)#[\p{L}\p{N}_-]+\1\s*\)/gu, ""), "<style>");
          checkCss(css, "<style>");
        }
      },
    },
  }),
};

/**
 * Optimised, prefixed and checked SVG markup. `prefix` makes every id and class
 * of the file its own, so several files can share a page. Throws RefusedSvg.
 */
export function cleanSvg(source, prefix, { precision = 3 } = {}) {
  if (/<!ENTITY|<!DOCTYPE[^>]*\[/i.test(source)) throw new RefusedSvg("DTD entities");
  let data;
  try {
    data = optimize(source, {
      multipass: true,
      floatPrecision: precision,
      plugins: [
        "preset-default",
        "removeDimensions",
        "removeScripts",
        "removeTitle",
        { name: "removeDesc", params: { removeAny: true } },
        "removeXlink",
        "convertStyleToAttrs",
        { name: "prefixIds", params: { prefix, delim: "-" } },
        dropLayoutStyles,
        allowlist,
      ],
    }).data;
  } catch (error) {
    if (error instanceof RefusedSvg) throw error;
    throw new RefusedSvg(`unparsable SVG (${String(error.message ?? error).split("\n")[0]})`);
  }
  if (!/^<svg[\s>]/.test(data)) throw new RefusedSvg("not an svg root");
  if (!/\sviewBox="[-\d.\s,e]+"/.test(data.slice(0, data.indexOf(">")))) throw new RefusedSvg("no viewBox");
  return data;
}

/** The viewBox of cleaned markup, as four numbers. */
export function viewBoxOf(svg) {
  const m = /\sviewBox="([^"]+)"/.exec(svg.slice(0, svg.indexOf(">")));
  const box = m ? m[1].trim().split(/[\s,]+/).map(Number) : [];
  if (box.length !== 4 || box.some((n) => !Number.isFinite(n)) || box[2] <= 0 || box[3] <= 0) throw new RefusedSvg("bad viewBox");
  return box;
}

/** The markup between the root's tags. */
export function innerOf(svg) {
  return svg.slice(svg.indexOf(">") + 1, svg.lastIndexOf("</svg>"));
}
