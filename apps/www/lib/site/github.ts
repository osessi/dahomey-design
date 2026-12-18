/** The author's GitHub profile. */
export const AUTHOR_URL = "https://github.com/osessi";
/** The repository, `owner/name`, and its URL: the one place the site names it. */
export const GITHUB_REPO = "osessi/dahomey-design";
export const GITHUB_URL = `https://github.com/${GITHUB_REPO}`;

/** Star count of the repository, or `null` when GitHub does not answer (private repo, rate limit, offline). */
export async function fetchStars(): Promise<number | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${GITHUB_REPO}`, {
      headers: { Accept: "application/vnd.github+json" },
      // A slow GitHub must not hold the page: give up and hide the pill.
      signal: AbortSignal.timeout(3000),
      // Cached on the server for an hour: at most 24 calls a day per deployment.
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const body: unknown = await res.json();
    const count = (body as { stargazers_count?: unknown }).stargazers_count;
    return typeof count === "number" && Number.isFinite(count) ? count : null;
  } catch {
    return null;
  }
}

/** 999, 1k, 12,4k: one decimal at most, French comma, rounded down so it never overstates. */
export function formatStars(count: number): string {
  if (count < 1000) return String(count);
  const tenths = Math.floor(count / 100) / 10;
  return `${String(tenths >= 100 ? Math.floor(tenths) : tenths).replace(".", ",")}k`;
}
