"use client";

import * as React from "react";
import {
  buildIconTree,
  type IconColors,
  type IconData,
  type IconStyle,
  type SvgNode,
} from "@/lib/icon-engine";

/*
 * One component for every Dahomey icon, in every style. The icon's drawing is
 * data (see @dahomey/icon-<name> items); the style is applied when it renders,
 * so a style set on <IconStyleProvider> reaches every icon below it.
 */

const IconStyleContext = React.createContext<Partial<IconStyle>>({});
const registered = new Map<string, IconData>();

/** Default style of the icons inside it (each icon can still override it). */
export function IconStyleProvider({ value, children }: { value: Partial<IconStyle>; children: React.ReactNode }) {
  const parent = React.useContext(IconStyleContext);
  const merged = React.useMemo(() => ({ ...parent, ...value }), [parent, value]);
  return <IconStyleContext.Provider value={merged}>{children}</IconStyleContext.Provider>;
}

/** Makes icons available to <Icon name="…" />. */
export function registerIcons(icons: Record<string, IconData>) {
  for (const [name, data] of Object.entries(icons)) registered.set(name, data);
}

export type IconProps = Omit<React.SVGProps<SVGSVGElement>, "color" | "stroke" | "name"> &
  Partial<IconStyle> & {
    /** The drawing; or `name` of an icon passed to registerIcons. */
    icon?: IconData;
    name?: string;
    /** Accessible name. Without it the icon is decorative. */
    title?: string;
    /** Fallback colours of the theme tokens, for SVG copied out of the page. */
    colors?: Partial<IconColors>;
  };

const ATTRS: Record<string, string> = {
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-miterlimit": "strokeMiterlimit",
  "stroke-dasharray": "strokeDasharray",
  "fill-rule": "fillRule",
  "aria-hidden": "aria-hidden",
  "aria-label": "aria-label",
};

function styleObject(style: string): React.CSSProperties {
  const out: Record<string, string> = {};
  for (const rule of style.split(";")) {
    const at = rule.indexOf(":");
    if (at > 0) out[rule.slice(0, at).trim().replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = rule.slice(at + 1).trim();
  }
  return out;
}

function toReact(node: SvgNode, key?: React.Key): React.ReactElement {
  const props: Record<string, unknown> = { key };
  for (const [name, value] of Object.entries(node.attrs)) {
    if (name === "xmlns") continue;
    if (name === "style") props.style = styleObject(value);
    else props[ATTRS[name] ?? name] = value;
  }
  const children = node.text ?? node.children?.map((child, i) => toReact(child, i));
  return React.createElement(node.tag, props, children);
}

export function Icon({
  icon,
  name,
  title,
  colors,
  variant,
  weight,
  corners,
  line,
  size,
  color,
  secondaryColor,
  gradient,
  ...props
}: IconProps) {
  const inherited = React.useContext(IconStyleContext);
  const id = `dh${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const data = icon ?? (name ? registered.get(name) : undefined);
  if (!data) return null;

  const own = { variant, weight, corners, line, size, color, secondaryColor, gradient };
  const style = { ...inherited, ...Object.fromEntries(Object.entries(own).filter(([, v]) => v !== undefined)) };
  // An aria-label names the icon like a title does: it stops being decorative.
  const label = title ?? props["aria-label"];
  const svg = toReact(buildIconTree(data, style, { id, colors, title: label })) as React.ReactElement<React.SVGProps<SVGSVGElement>>;
  return React.cloneElement(svg, { ...props, style: { ...svg.props.style, ...props.style } });
}

/** A component for one icon, e.g. `export const ArrowRight = createIcon("lucide-arrow-right", data)`. */
export function createIcon(name: string, data: IconData) {
  registered.set(name, data);
  function NamedIcon(props: Omit<IconProps, "icon" | "name">) {
    return <Icon icon={data} {...props} />;
  }
  NamedIcon.displayName = name.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
  return NamedIcon;
}
