"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { GITHUB_REPO, GITHUB_URL, formatStars } from "@/lib/site/github";

/** The GitHub mark (the octocat silhouette), drawn in the current colour. */
export function GithubMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className} fill="currentColor">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

type RepoInfo = { stars: number; forks: number; pushedAt: string | null; license: string | null };

let cache: Promise<RepoInfo | null> | null = null;

const STORE = "dahomey:repo";
// GitHub allows 60 anonymous calls an hour: one answer (or one refusal) serves every page for a while.
const FRESH = { found: 60 * 60_000, missing: 15 * 60_000 };

function stored(): { info: RepoInfo | null } | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? "null") as { at: number; info: RepoInfo | null } | null;
    if (saved && Date.now() - saved.at < (saved.info ? FRESH.found : FRESH.missing)) return { info: saved.info };
  } catch {}
  return undefined;
}

function store(info: RepoInfo | null) {
  try {
    localStorage.setItem(STORE, JSON.stringify({ at: Date.now(), info }));
  } catch {}
}

/**
 * One request per page load at most, shared by every reader and kept an hour in the browser;
 * `null` when GitHub does not answer (private repo, rate limit, offline).
 */
function loadRepo(): Promise<RepoInfo | null> {
  const saved = cache ? undefined : stored();
  if (saved) cache = Promise.resolve(saved.info);
  // The owner's public repositories, not the repository itself: a private one is simply absent
  // from the list (no 404 in the console), and the count stays out.
  cache ??= fetch(`https://api.github.com/users/${GITHUB_REPO.split("/")[0]}/repos?per_page=100&sort=pushed`, { headers: { Accept: "application/vnd.github+json" } })
    .then(async (res) => {
      if (!res.ok) return null;
      const list = (await res.json()) as { full_name?: unknown; stargazers_count?: unknown; forks_count?: unknown; pushed_at?: unknown; license?: { spdx_id?: unknown } | null }[];
      const body = Array.isArray(list) ? list.find((r) => typeof r.full_name === "string" && r.full_name.toLowerCase() === GITHUB_REPO.toLowerCase()) : undefined;
      if (!body || typeof body.stargazers_count !== "number") return null;
      return {
        stars: body.stargazers_count,
        forks: typeof body.forks_count === "number" ? body.forks_count : 0,
        pushedAt: typeof body.pushed_at === "string" ? body.pushed_at : null,
        license: typeof body.license?.spdx_id === "string" ? body.license.spdx_id : null,
      };
    })
    .catch(() => null)
    .then((info) => {
      store(info);
      return info;
    });
  return cache;
}

export function useRepo(): RepoInfo | null {
  const [info, setInfo] = useState<RepoInfo | null>(null);
  useEffect(() => {
    let live = true;
    loadRepo().then((r) => live && setInfo(r));
    return () => {
      live = false;
    };
  }, []);
  return info;
}

/**
 * The GitHub button of the bar: the mark, a star and the live count. Without an answer from
 * GitHub the count simply stays out; the button still leads to the repository.
 */
export function GithubStars({ className }: { className?: string }) {
  const t = useTranslations("site.github");
  const repo = useRepo();
  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={repo ? t("stars", { count: repo.stars }) : t("repo")}
      className={cn("dd-ctl group/gh gap-2 px-2.5", className)}
    >
      <GithubMark className="size-[17px]" />
      {repo && (
        <span className="flex items-center gap-1 border-s border-[var(--tk-line)] ps-2 font-mono text-[12px] text-foreground tabular-nums">
          <Star className="size-3.5 text-(--dd-ink) transition-transform duration-300 group-hover/gh:rotate-[72deg] motion-reduce:transition-none" strokeWidth={1.8} aria-hidden="true" />
          {formatStars(repo.stars)}
        </span>
      )}
    </a>
  );
}
