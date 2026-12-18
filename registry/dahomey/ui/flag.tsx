import { useId, type SVGProps } from "react";

/*
 * Flags in five shapes: 4:3 rectangle, square, circle, rounded square, and a
 * waving cloth (vertical strips of the flag, each riding a travelling wave,
 * with the folds shaded; still under prefers-reduced-motion). Flags are data:
 * install each one with @dahomey/flag-<code>, which registers it, then draw it
 * by code. No client JavaScript: the motion is CSS.
 *
 * The drawings are inserted as markup: they come from the flag modules of the
 * registry, cleaned and checked when they were built. Pass only such data.
 */

export type FlagShape = "rect" | "square" | "circle" | "rounded" | "wave";
export const FLAG_SHAPES: readonly FlagShape[] = ["rect", "square", "circle", "rounded", "wave"];

/** One drawing: the inside of an SVG (already cleaned) and its viewBox. */
export type FlagDrawing = { viewBox: string; body: string };

export type FlagData = {
  /** Lowercase code: ISO 3166-1 alpha-2 ("bj"), ISO 3166-2 ("us-tx") or a name ("african-union"). */
  id: string;
  /** Name, in French (the accessible name by default). */
  name: string;
  /** Name in English. */
  en?: string;
  /** 4:3 drawing. */
  rect?: FlagDrawing;
  /** 1:1 drawing. */
  square?: FlagDrawing;
  /** A drawing made for the circle, when the flag has one. */
  circle?: FlagDrawing;
};

const flags = new Map<string, FlagData>();

/** Registers a flag so that <Flag code="…"> can draw it; returns it for <Flag flag={…}>. */
export function defineFlag(data: FlagData): FlagData {
  flags.set(data.id, data);
  return data;
}

export function getFlag(code: string): FlagData | undefined {
  return flags.get(code.toLowerCase());
}

const escapeXml = (text: string) => text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const box = (viewBox: string) => viewBox.split(/[\s,]+/).map(Number) as [number, number, number, number];

/** The drawing's ids, prefixed by the build with `f-<code>-<shape>-`, made the instance's own. */
function own(data: FlagData, shape: "rect" | "square" | "circle", uid: string): string {
  const body = data[shape]!.body;
  return body.split(`f-${data.id}-${shape}-`).join(`${uid}${shape[0]}-`);
}

/** A drawing placed in a frame of another proportion: cropped to fill, centred. */
function fit(data: FlagData, shape: "rect" | "square" | "circle", uid: string, width: number, height: number): string {
  const [x, y, w, h] = box(data[shape]!.viewBox);
  return `<svg width="${width}" height="${height}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice">${own(data, shape, uid)}</svg>`;
}

/** The best square picture of a flag: its square drawing, else its rectangle cropped, else its circle. */
function squareBody(data: FlagData, uid: string): string {
  if (data.square) return fit(data, "square", uid, 512, 512);
  if (data.rect) return fit(data, "rect", uid, 512, 512);
  return fit(data, "circle", uid, 512, 512);
}

const OUTLINE = 'fill="none" stroke="#000" stroke-opacity=".12" vector-effect="non-scaling-stroke"';

export const WAVE_CSS =
  "@keyframes dh-flag-cloth{0%,100%{transform:translateY(calc(var(--a)*-1px))}50%{transform:translateY(calc(var(--a)*1px))}}" +
  "@keyframes dh-flag-fold{0%,100%{opacity:0}50%{opacity:var(--s)}}" +
  ".dh-flag-cloth{animation:dh-flag-cloth var(--p,3.2s) ease-in-out infinite}" +
  ".dh-flag-fold{animation:dh-flag-fold var(--p,3.2s) ease-in-out infinite}" +
  "@media (prefers-reduced-motion:reduce){.dh-flag-cloth,.dh-flag-fold{animation:none}}";

export type FlagMarkup = { viewBox: string; width: number; height: number; inner: string };

/**
 * The SVG of a flag in a shape, as markup: the same for the component, a copy
 * or a download. `uid` makes the ids unique in a page; `strips` sets the
 * smoothness of the wave.
 */
export function flagMarkup(
  data: FlagData,
  shape: FlagShape,
  { uid = "f", outline = false, strips = 24, period = 3.2 }: { uid?: string; outline?: boolean; strips?: number; period?: number } = {},
): FlagMarkup {
  if (shape === "rect") {
    if (!data.rect) return flagMarkup(data, "square", { uid, outline });
    const inner = fit(data, "rect", uid, 640, 480) + (outline ? `<rect x=".5" y=".5" width="639" height="479" ${OUTLINE}/>` : "");
    return { viewBox: "0 0 640 480", width: 640, height: 480, inner };
  }
  if (shape === "square") {
    return { viewBox: "0 0 512 512", width: 512, height: 512, inner: squareBody(data, uid) + (outline ? `<rect x=".5" y=".5" width="511" height="511" ${OUTLINE}/>` : "") };
  }
  if (shape === "circle" || shape === "rounded") {
    const clip = shape === "circle" ? '<circle cx="256" cy="256" r="256"/>' : '<rect width="512" height="512" rx="96"/>';
    const edge = shape === "circle" ? `<circle cx="256" cy="256" r="255.5" ${OUTLINE}/>` : `<rect x=".5" y=".5" width="511" height="511" rx="95.5" ${OUTLINE}/>`;
    const picture = shape === "circle" && data.circle ? fit(data, "circle", uid, 512, 512) : squareBody(data, uid);
    return {
      viewBox: "0 0 512 512",
      width: 512,
      height: 512,
      inner: `<clipPath id="${uid}clip">${clip}</clipPath><g clip-path="url(#${uid}clip)">${picture}</g>${outline ? edge : ""}`,
    };
  }

  // The waving cloth: vertical strips of the flag ride one travelling wave, its
  // height growing from the pole to the fly; each fold is shaded on its slope.
  const W = 640;
  const H = data.rect ? 480 : 640;
  const pad = Math.round(H * 0.07);
  const n = Math.max(6, Math.min(64, Math.round(strips)));
  const picture = data.rect ? fit(data, "rect", uid, W, H) : squareBody(data, uid).replace('width="512" height="512"', `width="${W}" height="${H}"`);
  const step = W / n;
  const cycles = 1.15;
  let parts = `<style>${WAVE_CSS}</style><defs><g id="${uid}cloth">${picture}</g>`;
  for (let i = 0; i < n; i++) {
    parts += `<clipPath id="${uid}s${i}"><rect x="${(i * step).toFixed(2)}" y="${-pad}" width="${(step + 0.6).toFixed(2)}" height="${H + 2 * pad}"/></clipPath>`;
  }
  parts += "</defs>";
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const amp = pad * 0.82 * (0.12 + 0.88 * t);
    const phase = cycles * t;
    const delay = -(phase * period).toFixed(3);
    // Still frame (reduced motion): the same wave, stopped.
    const still = (-Math.cos(2 * Math.PI * phase) * amp).toFixed(2);
    const fold = (0.1 + 0.1 * t).toFixed(3);
    const stillFold = ((Math.sin(2 * Math.PI * phase) * 0.5 + 0.5) * Number(fold)).toFixed(3);
    parts +=
      `<g clip-path="url(#${uid}s${i})"><g class="dh-flag-cloth" style="--a:${amp.toFixed(2)};--p:${period}s;animation-delay:${delay}s;transform:translateY(${still}px)">` +
      `<use href="#${uid}cloth"/>` +
      `<rect width="${W}" height="${H}" fill="#000" class="dh-flag-fold" style="--s:${fold};--p:${period}s;animation-delay:${(Number(delay) - period / 4).toFixed(3)}s;opacity:${stillFold}"/>` +
      "</g></g>";
  }
  return { viewBox: `0 ${-pad} ${W} ${H + 2 * pad}`, width: W, height: H + 2 * pad, inner: parts };
}

/** A standalone SVG document of a flag in a shape. */
export function flagSvg(data: FlagData, shape: FlagShape, options: { outline?: boolean; title?: string } = {}): string {
  const m = flagMarkup(data, shape, { uid: `f-${data.id}-`, outline: options.outline });
  const title = options.title ?? data.name;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${m.viewBox}" width="${m.width}" height="${m.height}" role="img" aria-label="${escapeXml(title)}"><title>${escapeXml(title)}</title>${m.inner}</svg>`;
}

export type FlagProps = Omit<SVGProps<SVGSVGElement>, "children" | "dangerouslySetInnerHTML"> & {
  /** Code of a flag registered by its module (import "@/components/dahomey/flags/<code>"). */
  code?: string;
  /** Or the flag itself. */
  flag?: FlagData;
  shape?: FlagShape;
  /** Height in pixels; the width follows the shape. Default 24. */
  size?: number;
  /** A faint edge, so white flags stay visible on white. Default true (not on the wave). */
  outline?: boolean;
  /** Strips of the wave: more is smoother. Default 24. */
  strips?: number;
  /** Accessible name; the flag's name by default. Pass aria-hidden for a decorative flag. */
  title?: string;
};

export function Flag({ code, flag, shape = "rect", size = 24, outline = true, strips, title, ...props }: FlagProps) {
  const uid = `f${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const data = flag ?? (code ? getFlag(code) : undefined);
  if (!data) {
    // Not registered: a neutral placeholder of the right size, never a crash.
    const width = shape === "rect" || shape === "wave" ? (size * 4) / 3 : size;
    return (
      <svg viewBox={`0 0 ${width} ${size}`} width={width} height={size} role="img" aria-label={title ?? code ?? "Drapeau"} data-flag={code} {...props}>
        <rect width={width} height={size} rx={shape === "circle" ? size / 2 : 2} fill="currentColor" opacity={0.12} />
      </svg>
    );
  }
  const m = flagMarkup(data, shape, { uid, outline: outline && shape !== "wave", strips });
  return (
    <svg
      viewBox={m.viewBox}
      width={(size * m.width) / m.height}
      height={size}
      role="img"
      aria-label={title ?? data.name}
      data-flag={data.id}
      data-shape={shape}
      {...props}
      dangerouslySetInnerHTML={{ __html: m.inner }}
    />
  );
}
