import { DocsChrome } from "@/components/site/docs-chrome";

/** The light catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/lumieres">) {
  return <DocsChrome>{children}</DocsChrome>;
}
