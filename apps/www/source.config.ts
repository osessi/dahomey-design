import { pageSchema } from "fumadocs-core/source/schema";
import { defineConfig, defineDocs } from "fumadocs-mdx/config";
import { createCssVariablesTheme } from "shiki";
import { z } from "zod";
import registry from "./registry.json";

type MdNode = { type: string; value?: string; url?: string; children?: MdNode[] };

/**
 * Replaces `{{SITE_URL}}` in code, inline code, text and links with the registry
 * homepage (registry.json), so the guides never hard-code the site's address.
 */
function remarkSiteUrl() {
  const swap = (node: MdNode) => {
    if (typeof node.value === "string") node.value = node.value.replaceAll("{{SITE_URL}}", registry.homepage);
    if (typeof node.url === "string") node.url = node.url.replaceAll("{{SITE_URL}}", registry.homepage);
    node.children?.forEach(swap);
  };
  return (tree: MdNode) => swap(tree);
}

export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    schema: pageSchema.extend({
      /** Sidebar badge. */
      badge: z.enum(["new", "pro"]).optional(),
    }),
  },
});

// Code colours come from CSS variables (see app/docs/docs.css), so code
// blocks follow the theme and the light/dark mode like the rest of the page.
const dahomeyCode = createCssVariablesTheme({ name: "dahomey", variablePrefix: "--code-", fontStyle: true });

export default defineConfig({
  mdxOptions: {
    remarkPlugins: (plugins) => [remarkSiteUrl, ...plugins],
    rehypeCodeOptions: {
      themes: { light: dahomeyCode, dark: dahomeyCode },
      defaultColor: "light",
      icon: false,
    },
  },
});
