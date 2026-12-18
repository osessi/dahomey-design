import { DocsChrome } from "@/components/site/docs-chrome";

/** The Données catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/donnees">) {
  return <DocsChrome>{children}</DocsChrome>;
}
