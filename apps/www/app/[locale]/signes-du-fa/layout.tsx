import { DocsChrome } from "@/components/site/docs-chrome";

/** Catalogue pages live in the docs shell: the main sidebar stays, the page brings its collection panel. */
export default function Layout({ children }: LayoutProps<"/[locale]/signes-du-fa">) {
  return <DocsChrome>{children}</DocsChrome>;
}
