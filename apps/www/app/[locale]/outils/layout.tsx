import { DocsChrome } from "@/components/site/docs-chrome";

/** The tools live in the docs shell, beside the main sidebar. */
export default function Layout({ children }: LayoutProps<"/[locale]/outils">) {
  return <DocsChrome>{children}</DocsChrome>;
}
