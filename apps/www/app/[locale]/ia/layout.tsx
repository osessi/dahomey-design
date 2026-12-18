import { DocsChrome } from "@/components/site/docs-chrome";

/** The AI and voice catalogue and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/ia">) {
  return <DocsChrome>{children}</DocsChrome>;
}
