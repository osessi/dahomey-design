import { DocsChrome } from "@/components/site/docs-chrome";

/** The Agenda catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/agenda">) {
  return <DocsChrome>{children}</DocsChrome>;
}
