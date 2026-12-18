import { DocsChrome } from "@/components/site/docs-chrome";

/** The Sections marketing catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/sections">) {
  return <DocsChrome>{children}</DocsChrome>;
}
