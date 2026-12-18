import { DocsChrome } from "@/components/site/docs-chrome";

/** The showcase and navigation catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/vitrine">) {
  return <DocsChrome>{children}</DocsChrome>;
}
