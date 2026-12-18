import { vi } from "vitest";
import fr from "@/messages/fr.json";

// Components read their text with next-intl. Outside Next (unit tests) there is no provider:
// the hooks answer in French, the site's source language, exactly as on the French pages.
vi.mock("next-intl", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next-intl")>();
  return {
    ...actual,
    useLocale: () => "fr",
    useMessages: () => fr,
    useTranslations: (namespace?: string) => actual.createTranslator({ locale: "fr", messages: fr, namespace: namespace as never }),
  };
});

// French links are the plain paths: the locale-aware navigation is Next's own in tests.
vi.mock("@/i18n/navigation", async () => {
  const link = await import("next/link");
  const navigation = await import("next/navigation");
  return {
    Link: link.default,
    usePathname: navigation.usePathname,
    useRouter: navigation.useRouter,
    redirect: navigation.redirect,
    getPathname: ({ href }: { href: string }) => href,
  };
});
