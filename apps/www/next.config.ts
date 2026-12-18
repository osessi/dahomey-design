import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import registry from "./registry.json";

const nextConfig: NextConfig = {
  // Do not generate AGENTS.md.
  agentRules: false,
  // Thousands of item pages are prerendered: a busy machine can need more than the default 60 s for one.
  staticPageGenerationTimeout: 300,
  // The Cloudflare build (cloudflare/build.mjs) skips the type check: CI runs `pnpm typecheck` on its own.
  typescript: { ignoreBuildErrors: process.env.NEXT_SKIP_TYPECHECK === "1" },
  // « Nouveau » badges are computed against the build date, the same on the server and the client.
  // The registry URL (registry.json homepage) as a plain string for client code (lib/site/install.ts).
  env: { BUILD_DATE: new Date().toISOString().slice(0, 10), REGISTRY_HOMEPAGE: registry.homepage },
  // The per-icon registry route reads the generated icon data from disk.
  outputFileTracingIncludes: { "/r/[name]": ["./public/icons/data/**", "./public/logos/data/**", "./public/flags/data/**", "./public/sons/data/**", "./public/maps/data/index.json", "./public/maps/data/maps/**"] },
  // The cross-source families became sub-sections of the sidebar by usage (lib/usage/taxonomy.json).
  async redirects() {
    return [
      { source: "/collections/effets-ascii", destination: "/catalogue/animations/effets-ascii", permanent: true },
      { source: "/collections/effets-animes", destination: "/catalogue/animations/effets-animes", permanent: true },
      { source: "/collections/animations-de-texte", destination: "/catalogue/animations/animations-de-texte", permanent: true },
      { source: "/collections/arriere-plans", destination: "/catalogue/animations/arriere-plans-animes", permanent: true },
      // The same moves under every language prefix (app/[locale]): /en/collections/… → /en/catalogue/….
      { source: "/:locale(en|es|pt|de|it|ar|zh|ja|hi|sw|yo|ha|fon)/collections/effets-ascii", destination: "/:locale/catalogue/animations/effets-ascii", permanent: true },
      { source: "/:locale(en|es|pt|de|it|ar|zh|ja|hi|sw|yo|ha|fon)/collections/effets-animes", destination: "/:locale/catalogue/animations/effets-animes", permanent: true },
      { source: "/:locale(en|es|pt|de|it|ar|zh|ja|hi|sw|yo|ha|fon)/collections/animations-de-texte", destination: "/:locale/catalogue/animations/animations-de-texte", permanent: true },
      { source: "/:locale(en|es|pt|de|it|ar|zh|ja|hi|sw|yo|ha|fon)/collections/arriere-plans", destination: "/:locale/catalogue/animations/arriere-plans-animes", permanent: true },
    ];
  },
  // 3D models and their pictures are loaded by installed components from other sites: CORS.
  async headers() {
    return [
      {
        source: "/3d/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: "*" },
          { key: "Cross-Origin-Resource-Policy", value: "cross-origin" },
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

export default withNextIntl(createMDX()(nextConfig));
