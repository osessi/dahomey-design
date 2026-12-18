import { loader } from "fumadocs-core/source";
import { docs } from "fumadocs-mdx:collections/server";
import { isIconName } from "@/components/site/icons";
import type { DocLink } from "@/lib/site/nav";

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
});

/** The guide pages, in the order of content/docs/meta.json. */
export function getDocLinks(): DocLink[] {
  const byUrl = new Map(source.getPages().map((page) => [page.url, page]));
  const links: DocLink[] = [];
  for (const node of source.pageTree.children) {
    if (node.type !== "page") continue;
    const page = byUrl.get(node.url);
    if (!page) continue;
    links.push({
      title: page.data.title,
      href: page.url,
      icon: isIconName(page.data.icon) ? page.data.icon : "book",
      badge: page.data.badge,
    });
  }
  return links;
}
