import { DocsChrome } from "@/components/site/docs-chrome";

/** The compliance and learning catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/conformite-formation">) {
  return <DocsChrome>{children}</DocsChrome>;
}
