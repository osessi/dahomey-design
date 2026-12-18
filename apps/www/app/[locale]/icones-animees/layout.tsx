import { DocsChrome } from "@/components/site/docs-chrome";

/** The animated icon catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/icones-animees">) {
  return <DocsChrome>{children}</DocsChrome>;
}
