import { installCommand as install, type PackageManager } from "@/lib/site/install";
import type { DiagramData } from "@/registry/dahomey/ui/diagrams/geometry";

/** The registry item of a preset, e.g. `diagram-agent-loop`. */
export const itemName = (slug: string) => `diagram-${slug}`;

/** `pnpm dlx shadcn@latest add @dahomey/diagram-agent-loop`, or with `url` the item's full URL. */
export const installCommand = (slug: string, pm: PackageManager = "pnpm", options: { url?: boolean } = {}) =>
  install(pm, itemName(slug), options);

const pascal = (slug: string) => slug.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
const camel = (slug: string) => slug.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());

/** How the installed preset is used. */
export function usageSnippet(slug: string): string {
  return [
    'import { Diagram } from "@/components/dahomey/diagrams/diagram"',
    `import ${camel(slug)} from "@/components/dahomey/diagrams/presets/${slug}"`,
    "",
    `export function ${pascal(slug)}Diagram() {`,
    `  return <Diagram preset={${camel(slug)}} />`,
    "}",
  ].join("\n");
}

/** The icons a diagram's nodes name, in order, once each. */
export const usedIcons = (data: DiagramData) => [...new Set(data.nodes.flatMap((n) => (n.icon ? [n.icon] : [])))].sort();

/**
 * A self-contained component with the diagram's data inline (as edited), for a project that
 * has the `diagram` engine: the icons come from lucide-react.
 */
export function reactSnippet(slug: string, data: DiagramData): string {
  const icons = usedIcons(data);
  const json = JSON.stringify(data, null, 2).replace(/"([A-Za-z_$][\w$]*)":/g, "$1:");
  return [
    '"use client"',
    "",
    ...(icons.length ? [`import { ${icons.join(", ")} } from "lucide-react"`] : []),
    'import { Diagram, type DiagramData } from "@/components/dahomey/diagrams/diagram"',
    "",
    `const data: DiagramData = ${json}`,
    "",
    `export function ${pascal(slug)}Diagram() {`,
    `  return <Diagram data={data}${icons.length ? ` icons={{ ${icons.join(", ")} }}` : ""} />`,
    "}",
    "",
  ].join("\n");
}

type Parsed = { ok: true; data: DiagramData } | { ok: false; error: string };

const isPoint = (v: unknown) => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === "number" && Number.isFinite(n));
const SIDES = ["top", "right", "bottom", "left"];

/** Reads edited JSON into diagram data, or says (in French) what is wrong with it. */
export function parseDiagram(text: string, knownIcons: readonly string[]): Parsed {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch (error) {
    return { ok: false, error: `JSON invalide : ${(error as Error).message}` };
  }
  const fail = (error: string): Parsed => ({ ok: false, error });
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return fail("Le diagramme doit être un objet.");
  const d = raw as Record<string, unknown>;
  if (typeof d.title !== "string" || !d.title.trim()) return fail("« title » doit être un texte non vide.");
  if (typeof d.summary !== "string") return fail("« summary » doit être un texte.");
  const grid = d.grid as Record<string, unknown> | undefined;
  if (!grid || typeof grid.cols !== "number" || typeof grid.rows !== "number") return fail("« grid » doit avoir « cols » et « rows ».");
  if (!Array.isArray(d.nodes) || !d.nodes.length) return fail("« nodes » doit être une liste non vide.");
  if (!Array.isArray(d.edges)) return fail("« edges » doit être une liste.");
  const ids = new Set<string>();
  for (const [i, n] of (d.nodes as Record<string, unknown>[]).entries()) {
    const where = `Nœud ${i + 1}`;
    if (!n || typeof n.id !== "string" || !n.id) return fail(`${where} : « id » manquant.`);
    if (ids.has(n.id)) return fail(`${where} : l'id « ${n.id} » est déjà pris.`);
    ids.add(n.id);
    if (typeof n.label !== "string") return fail(`${where} (« ${n.id} ») : « label » doit être un texte.`);
    if (!isPoint(n.at)) return fail(`${where} (« ${n.id} ») : « at » doit être [colonne, ligne].`);
    if (n.atTall !== undefined && !isPoint(n.atTall)) return fail(`${where} (« ${n.id} ») : « atTall » doit être [colonne, ligne].`);
    if (n.kind !== undefined && !["box", "pill", "circle", "icon"].includes(n.kind as string))
      return fail(`${where} (« ${n.id} ») : « kind » vaut box, pill, circle ou icon.`);
    if (n.icon !== undefined && !knownIcons.includes(n.icon as string))
      return fail(`${where} (« ${n.id} ») : icône inconnue « ${String(n.icon)} ». Disponibles : ${knownIcons.join(", ")}.`);
    if (n.count !== undefined && typeof (n.count as Record<string, unknown>)?.to !== "number")
      return fail(`${where} (« ${n.id} ») : « count » doit avoir un nombre « to ».`);
  }
  for (const [i, e] of (d.edges as Record<string, unknown>[]).entries()) {
    const where = `Lien ${i + 1}`;
    if (!e || !ids.has(e.from as string)) return fail(`${where} : « from » ne nomme aucun nœud.`);
    if (!ids.has(e.to as string)) return fail(`${where} : « to » ne nomme aucun nœud.`);
    if (e.kind !== undefined && !["straight", "orthogonal", "curved"].includes(e.kind as string))
      return fail(`${where} : « kind » vaut straight, orthogonal ou curved.`);
    for (const key of ["fromSide", "toSide", "fromSideTall", "toSideTall"])
      if (e[key] !== undefined && !SIDES.includes(e[key] as string)) return fail(`${where} : « ${key} » vaut top, right, bottom ou left.`);
  }
  return { ok: true, data: raw as DiagramData };
}

/** Any computed colour as #rrggbb (or #rrggbbaa); keeps what it cannot read. */
function hex(value: string): string {
  const m = value.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (!m) return value;
  const byte = (n: number) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0");
  let alpha = "";
  if (m[4] !== undefined) {
    const a = m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    if (a < 1) alpha = byte(a * 255);
  }
  return `#${byte(+m[1])}${byte(+m[2])}${byte(+m[3])}${alpha}`;
}

const PAINT = { fill: "fill", stroke: "stroke", color: "color" } as const;

/**
 * A static snapshot of a drawn diagram as standalone SVG: the theme's colours written out,
 * the moving parts (packets, flow offsets, draw-in) left behind, the text in the page's font.
 */
export function snapshotSvg(svg: SVGSVGElement, title: string): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const live = [svg, ...svg.querySelectorAll("*")];
  const copies = [clone, ...clone.querySelectorAll("*")];
  live.forEach((el, i) => {
    const copy = copies[i];
    const style = getComputedStyle(el);
    for (const [attr, prop] of Object.entries(PAINT)) {
      const value = copy.getAttribute(attr);
      if (value && (value.includes("var(") || value === "currentColor")) copy.setAttribute(attr, hex(style.getPropertyValue(prop)));
    }
    // Inline styles hold the animation state, and the font of the mono labels.
    const family = (el as SVGElement).style?.fontFamily;
    copy.removeAttribute("style");
    if (family && el !== svg) copy.setAttribute("font-family", style.fontFamily);
    for (const name of [...copy.getAttributeNames()]) if (name.startsWith("data-") || name === "class" || name.startsWith("aria-")) copy.removeAttribute(name);
  });
  live.forEach((el, i) => el.hasAttribute("data-packet") && copies[i].remove());
  const box = svg.getAttribute("viewBox")!.split(" ").map(Number);
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(Math.round(box[2])));
  clone.setAttribute("height", String(Math.round(box[3])));
  clone.setAttribute("role", "img");
  clone.setAttribute("font-family", getComputedStyle(svg).fontFamily);
  clone.removeAttribute("aria-describedby");
  const t = document.createElementNS("http://www.w3.org/2000/svg", "title");
  t.textContent = title;
  clone.insertBefore(t, clone.firstChild);
  return new XMLSerializer().serializeToString(clone);
}
