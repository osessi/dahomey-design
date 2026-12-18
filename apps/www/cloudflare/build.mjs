/**
 * The Cloudflare build: `pnpm build` (generated data, registry, `next build`) with the deployment's
 * settings, then cloudflare/pack.mjs. Without these variables `next dev` and `next build` keep
 * every language and the server-side search.
 * Usage (from apps/www): node cloudflare/build.mjs [--pack-only]
 */
import { execFileSync } from "node:child_process";

const env = {
  ...process.env,
  // Published languages: French (no prefix) and English (/en), every page prerendered in both.
  NEXT_PUBLIC_SITE_LOCALES: "fr,en",
  NEXT_PUBLIC_PRERENDER_LOCALES: "en",
  // No server: the ⌘K search loads the index exported at build time (app/api/search-index).
  NEXT_PUBLIC_SEARCH_INDEX: "/api/search-index",
  NEXT_TELEMETRY_DISABLED: "1",
  // Type checking is CI's job (pnpm typecheck); in `next build` it takes over 20 minutes and 4 GB+.
  NEXT_SKIP_TYPECHECK: "1",
  UV_THREADPOOL_SIZE: "8",
};
const run = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit", env });

if (!process.argv.includes("--pack-only")) run("pnpm", ["build"]);
run(process.execPath, ["cloudflare/pack.mjs"]);
