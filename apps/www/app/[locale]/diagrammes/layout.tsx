import { DocsChrome } from "@/components/site/docs-chrome";

/** The diagrams catalogue and its pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/diagrammes">) {
  return <DocsChrome>{children}</DocsChrome>;
}
