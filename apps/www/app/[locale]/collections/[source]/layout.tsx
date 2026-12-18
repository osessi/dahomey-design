import { DocsChrome } from "@/components/site/docs-chrome";

/** Imported collections live in the docs shell: the main sidebar stays, the page brings its collection panel. */
export default function Layout({ children }: LayoutProps<"/[locale]/collections/[source]">) {
  return <DocsChrome>{children}</DocsChrome>;
}
