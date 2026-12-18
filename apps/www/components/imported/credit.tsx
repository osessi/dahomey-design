"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { ImportedMeta } from "@/lib/imported/types";

/** Where the collection comes from, and under which licence. */
export function Credit({ meta, compact = false }: { meta: Pick<ImportedMeta, "name" | "homepage" | "licence" | "credits">; compact?: boolean }) {
  // A page gathering many collections credits them in one line: each item's page carries its full licence.
  if (meta.credits && compact && meta.credits.length > 2) return <CreditsLine credits={meta.credits} />;
  if (meta.credits)
    return (
      <div className={cn("grid gap-1.5", compact && "px-2.5 pt-2")}>
        {meta.credits.map((c) => (
          <Credit key={c.name} meta={c} compact={false} />
        ))}
      </div>
    );
  return <CreditLine meta={meta} compact={compact} />;
}

function CreditsLine({ credits }: { credits: NonNullable<ImportedMeta["credits"]> }) {
  const t = useTranslations("collection");
  return (
      <p className="px-2.5 pt-2 text-xs leading-relaxed text-muted-foreground" data-testid="imported-credit">
        {t("basedOn")}{" "}
        {credits.map((c, i) => (
          <span key={c.name}>
            <a href={c.homepage} className="text-foreground underline underline-offset-4" rel="noopener" target="_blank">
              {c.name}
            </a>{" "}
            ({c.licence.spdx}){i < credits.length - 1 ? ", " : ". "}
          </span>
        ))}
        {t("eachKeepsLicence")}
      </p>
  );
}

function CreditLine({ meta, compact }: { meta: Pick<ImportedMeta, "name" | "homepage" | "licence">; compact: boolean }) {
  const t = useTranslations("collection");
  return (
    <p className={cn("text-xs leading-relaxed text-muted-foreground", compact && "px-2.5 pt-2")} data-testid="imported-credit">
      {t.rich(meta.licence.spdx === "none" ? "creditNoLicence" : "credit", {
        source: () => (
          <a href={meta.homepage} className="text-foreground underline underline-offset-4" rel="noopener" target="_blank">
            {meta.name}
          </a>
        ),
        spdx: meta.licence.spdx,
        copyright: meta.licence.copyright,
      })}
      {compact ? "" : ` ${t("creditFull")}`}
    </p>
  );
}

/** A notice the visitor must see before using the collection (the licence of a peer dependency). */
export function Notice({ notice, className }: { notice: NonNullable<ImportedMeta["page"]["notice"]>; className?: string }) {
  return (
    <p data-testid="imported-notice" className={cn("max-w-[680px] rounded-lg bg-surface-1 px-3.5 py-2.5 text-sm text-muted-foreground", className)}>
      {notice.text}{" "}
      <a href={notice.href} className="text-foreground underline underline-offset-4" {...(notice.href.startsWith("/") ? {} : { rel: "noopener", target: "_blank" })}>
        {notice.link}
      </a>
    </p>
  );
}
