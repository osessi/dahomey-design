import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { isLocale, LOCALE_INFO, LOCALES } from "@/i18n/locales";
import { loadMessages } from "@/i18n/messages";
import { getItems } from "@/lib/registry";
import { SITE_URL } from "@/lib/site/install";
import { buildNav } from "@/lib/site/nav";
import { getDocLinks } from "@/lib/source";
import { ThemeProvider } from "@/lib/theme/theme-provider";
import { themeScript } from "@/lib/theme/theme-script";
import { SiteProviders } from "@/components/chrome/site-search";
import "../globals.css";
import "@/components/chrome/chrome.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  // latin-ext carries the letters of Fon, Yoruba and Hausa (ɖ ɛ ɔ ẹ ọ ṣ ɓ ɗ ƙ…); fetched only where used.
  subsets: ["latin", "latin-ext"],
});

// Arabic letters only (unicode-range): never downloaded on pages without Arabic text.
const notoArabic = Noto_Sans_Arabic({
  variable: "--font-noto-arabic",
  subsets: ["arabic"],
  preload: false,
  // No metric fallback face: it would cover every character and hide Geist behind it.
  adjustFontFallback: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(SITE_URL),
    title: "Dahomey Design",
    description: t("siteDescription"),
    openGraph: { type: "website", siteName: "Dahomey Design", locale: LOCALE_INFO[locale].og },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const messages = await loadMessages(locale);
  const info = LOCALE_INFO[locale];
  return (
    <html
      lang={info.tag}
      dir={info.dir}
      data-theme="dark"
      data-preset="laterite"
      // The inline script rewrites these attributes before hydration.
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${locale === "ar" ? notoArabic.variable : ""} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ThemeProvider>
            <SiteProviders docs={getDocLinks()} groups={buildNav(getItems())}>
              {children}
            </SiteProviders>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
