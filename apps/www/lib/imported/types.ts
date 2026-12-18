import type { ComponentType } from "react";

/** The sidebar sections an imported collection can sit in. */
export type ImportedSection = "composants" | "blocs" | "animations" | "video" | "graphiques" | "avatars";

/** One imported source, as lib/imported/catalog.json lists it. */
export type ImportedSource = {
  id: string;
  name: string;
  /** The catalogue's title in the sidebar and on its page. */
  title: string;
  /** The page's path segment: /collections/<route>. */
  route: string;
  section: ImportedSection;
  icon: string;
  count: number;
};

export type ImportedItem = {
  /** The page's path segment: /collections/<route>/<slug>. */
  slug: string;
  /** The registry name: `shadcn add @dahomey/<name>`. */
  name: string;
  title: string;
  description: string;
  category: string;
  /** Main file, relative to registry/dahomey/<source>/. */
  file: string;
  files: string[];
  /** The component the main file exports, `default`, or null when there is nothing to render. */
  exportName: string | null;
  dependencies: string[];
  /** Slugs of the source's items this one installs with it. */
  needs: string[];
  /** In a cross-source family: the item's own source and page route. */
  source?: string;
  route?: string;
  /** False when the item has nothing to show on its own (a part other items install). */
  preview?: boolean;
  /** The preview is a demo (the source's own, adapted), not the bare component. */
  demo?: boolean;
  /** Decorative effects to review (gradient, glow, glass, canvas colours). */
  review?: string[];
  /** On a page that gathers several libraries: the name of the credit (meta.credits) this item comes from. */
  credit?: string;
  /** Its sub-section of the sidebar (lib/usage/taxonomy.json), written by the importer. */
  usage?: string;
  /** On a usage page: the preview layout of the item's own source and category. */
  stage?: { props?: Record<string, unknown>; className?: string; width?: number; frame?: [number, number]; size?: "sm" | "md" | "lg"; interactive?: boolean };
};

export type ImportedMeta = {
  /** A family page lists the licence of each source instead of one. */
  credits?: { name: string; homepage: string; licence: { spdx: string; copyright: string; url: string } }[];
  id: string;
  name: string;
  homepage: string;
  licence: { spdx: string; copyright: string; url: string };
  page: {
    route: string;
    title: string;
    section: ImportedSection;
    icon: string;
    lead: string;
    /** A notice shown on the catalogue and item pages (licence of a peer dependency, for example). */
    notice?: { text: string; href: string; link: string };
  };
  preview: {
    /** Props every preview gets. */
    props?: Record<string, unknown>;
    /** Props for the large preview of an item's page. */
    detailProps?: Record<string, unknown>;
    /** Per item props, by slug. */
    perItem?: Record<string, Record<string, unknown>>;
    className?: string;
    /** Card size in the grid: sm for loaders, md for components, lg for blocks. */
    size?: "sm" | "md" | "lg";
    /** A size per category, e.g. { sections: "lg" }. */
    categorySize?: Record<string, "sm" | "md" | "lg">;
    /** Layout width of the preview content, in px, before it is scaled to fit. */
    width?: number;
    categoryWidth?: Record<string, number>;
    /** A fixed frame [width, height] for items that fill their container. */
    frame?: [number, number];
    categoryFrame?: Record<string, [number, number]>;
    /** Previews people can use (buttons, inputs); loaders and pictures are not. */
    interactive?: boolean;
  };
  count: number;
  categories: { id: string; label: string; count: number }[];
  items: ImportedItem[];
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- previews render third-party components with their own props
export type PreviewLoaders = Record<string, () => Promise<ComponentType<any>>>;
