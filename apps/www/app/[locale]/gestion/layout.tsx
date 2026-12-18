import { DocsChrome } from "@/components/site/docs-chrome";

/** The application catalogue (shell, settings, notifications, onboarding) and its item pages live in the docs shell. */
export default function Layout({ children }: LayoutProps<"/[locale]/gestion">) {
  return <DocsChrome>{children}</DocsChrome>;
}
