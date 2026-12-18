import { DocsChrome } from "@/components/site/docs-chrome";

/** The map catalogue and its component pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/cartes">) {
  return <DocsChrome>{children}</DocsChrome>;
}
