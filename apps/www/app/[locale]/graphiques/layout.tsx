import { DocsChrome } from "@/components/site/docs-chrome";

/** The Graphiques catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/graphiques">) {
  return <DocsChrome>{children}</DocsChrome>;
}
