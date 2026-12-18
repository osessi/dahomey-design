"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BookOpen, Bug, GitFork, Mail, MessageSquareText, Scale, Star } from "lucide-react";
import { AUTHOR_URL, GITHUB_REPO, GITHUB_URL, formatStars } from "@/lib/site/github";
import { GithubMark, useRepo } from "./github";
import { CONTACT_EMAIL, openContactDialog } from "./contact-dialog";
import { useFormat } from "./use-format";

const mono = "font-[family-name:var(--tsf-mono)] text-[11.5px] tracking-[0.08em] text-[var(--tsf-muted)] uppercase";

/**
 * Under the footer's link columns: the repository card (name, live stars and forks, licence,
 * last push), then the ways to reach the project. GitHub's figures stay out when it does not answer.
 */
export function FooterExtras({ version }: { version: string }) {
  const t = useTranslations("site.footer");
  const { date } = useFormat();
  const repo = useRepo();
  const pushed = repo?.pushedAt ? date(new Date(repo.pushedAt)) : null;
  return (
    <div className="grid gap-6 border-t border-[color-mix(in_srgb,var(--tsf-ink)_11%,transparent)] px-[clamp(12px,2.3cqw,32px)] py-[clamp(20px,2.4cqw,30px)]">
      <div className="grid gap-3">
        <p className={mono}>{t("repo")}</p>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group/repo grid gap-3 border border-[color-mix(in_srgb,var(--tsf-ink)_14%,transparent)] p-4 text-[var(--tsf-ink)] outline-none transition-colors hover:border-[var(--tsf-accent)] hover:bg-[color-mix(in_srgb,var(--tsf-accent)_6%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
        >
          <span className="flex items-center gap-2.5">
            <GithubMark className="size-5" />
            <span className="min-w-0 flex-1 truncate font-[family-name:var(--tsf-mono)] text-[14px]">{GITHUB_REPO}</span>
            <span aria-hidden="true" className="transition-transform group-hover/repo:translate-x-1">
              →
            </span>
          </span>
          <span className="text-[13.5px] leading-relaxed text-[var(--tsf-muted)]">{t("repoText")}</span>
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1.5 font-[family-name:var(--tsf-mono)] text-[12px] text-[var(--tsf-muted)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--tsf-ink)]">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-[var(--tsf-accent)]" />
              {version}
            </span>
            {repo && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <Star className="size-3.5" aria-hidden="true" />
                  {t("stars", { count: formatStars(repo.stars) })}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <GitFork className="size-3.5" aria-hidden="true" />
                  {t("forks", { count: repo.forks })}
                </span>
              </>
            )}
            <span className="inline-flex items-center gap-1.5">
              <Scale className="size-3.5" aria-hidden="true" />
              {repo?.license ?? "MIT"}
            </span>
            {pushed && <span>{t("updated", { date: pushed })}</span>}
          </span>
        </a>
      </div>
      <div className="grid gap-3">
        <p className={mono}>{t("follow")}</p>
        <div className="flex flex-wrap gap-2">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="dd-chip">
            <Star className="size-4" aria-hidden="true" />
            {t("star")}
          </a>
          <a href={`${GITHUB_URL}/issues`} target="_blank" rel="noopener noreferrer" className="dd-chip">
            <Bug className="size-4" aria-hidden="true" />
            {t("issue")}
          </a>
          <Link href="/docs" className="dd-chip">
            <BookOpen className="size-4" aria-hidden="true" />
            {t("docs")}
          </Link>
          <button type="button" onClick={openContactDialog} className="dd-chip">
            <MessageSquareText className="size-4" aria-hidden="true" />
            {t("contact")}
          </button>
          <a href={AUTHOR_URL} target="_blank" rel="noopener noreferrer" aria-label={t("author")} className="dd-chip w-9 justify-center px-0">
            <GithubMark className="size-4" />
          </a>
          <a href={`mailto:${CONTACT_EMAIL}`} aria-label={t("write", { email: CONTACT_EMAIL })} className="dd-chip w-9 justify-center px-0">
            <Mail className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
