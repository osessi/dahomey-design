import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import registry from "./registry.json";

export default defineConfig({
  resolve: {
    // Registry items import each other as a project would (@/components/dahomey/…), like tsconfig.json.
    alias: [
      { find: /^@\/components\/dahomey\//, replacement: fileURLToPath(new URL("./registry/dahomey/ui/", import.meta.url)) },
      { find: /^@\//, replacement: fileURLToPath(new URL("./", import.meta.url)) },
    ],
  },
  test: {
    // Inlined by next.config.ts in the app.
    env: { REGISTRY_HOMEPAGE: registry.homepage },
    include: ["**/*.test.{ts,tsx}"],
    // Text comes from next-intl; tests read it in French (see i18n/test-setup.ts).
    setupFiles: ["./i18n/test-setup.ts"],
    server: { deps: { inline: ["next-intl"] } },
    exclude: ["node_modules/**", ".next/**", "e2e/**"],
  },
});
