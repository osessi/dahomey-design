"use client";

import { Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useId, useRef, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { LOCALE_INFO, LOCALES, localizedPath, type Locale } from "@/i18n/locales";
import { cn } from "@/lib/utils";
import { useDismiss } from "./use-dismiss";
import { VerifiedBadge } from "./verified-badge";

/**
 * Language selector of the site headers. Each language is a real link to the same page in that
 * language (crawlable, with hreflang); the current query and hash are kept.
 */
export function LanguageMenu({ className }: { className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale() as Locale;
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [suffix, setSuffix] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        data-testid="language-menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          // The query string and hash are only known in the browser: the links keep them.
          setSuffix(window.location.search + window.location.hash);
          setOpen((o) => !o);
        }}
        className={cn(
          "flex h-[34px] cursor-pointer items-center gap-1.5 rounded-md bg-surface-1 px-2.5 text-muted-foreground outline-none transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
      >
        <Globe className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
        {/* The name says the language in full; the visible code is a short form of it. */}
        <span className="sr-only">{t("languageCurrent", { name: LOCALE_INFO[locale].name })}</span>
        <span aria-hidden="true" className="font-mono text-xs uppercase">
          {locale}
        </span>
      </button>
      {open && (
        <ul
          id={listId}
          role="menu"
          aria-label={t("language")}
          className="absolute end-0 top-[calc(100%+6px)] z-50 grid max-h-[min(70vh,520px)] w-[220px] gap-0.5 overflow-y-auto rounded-lg bg-surface-1 p-1.5 shadow-[0_12px_32px_rgb(0_0_0/0.28)] ring-1 ring-border"
        >
          {LOCALES.map((code) => {
            const info = LOCALE_INFO[code];
            const selected = code === locale;
            return (
              <li key={code} role="none">
                <a
                  role="menuitemradio"
                  aria-checked={selected}
                  href={localizedPath(pathname, code) + suffix}
                  hrefLang={info.tag}
                  lang={info.tag}
                  dir={info.dir}
                  onClick={close}
                  className={cn(
                    "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-start transition-colors hover:bg-surface-2",
                    selected ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span className="flex-1 truncate">{info.name}</span>
                  {selected ? <VerifiedBadge size={14} active /> : <span className="font-mono text-[11px] text-[var(--faint)] uppercase">{code}</span>}
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
