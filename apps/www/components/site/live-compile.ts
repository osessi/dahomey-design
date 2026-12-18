import type { ComponentType } from "react";
import { LIVE_MODULES } from "./live-modules";

const REQUIRE = /\brequire\(\s*(['"])([^'"]+)\1\s*\)/g;

/**
 * Compiles demo source (TSX, ES imports) into a React component, in the
 * browser. Imports resolve against LIVE_MODULES; the default export is the
 * component. Throws an Error whose message is shown under the preview.
 */
export async function compileDemo(source: string): Promise<ComponentType> {
  const { transform } = await import("sucrase");
  const { code } = transform(source, {
    transforms: ["typescript", "jsx", "imports"],
    jsxRuntime: "automatic",
    production: true,
    filePath: "demo.tsx",
  });

  const specifiers = new Set([...code.matchAll(REQUIRE)].map((m) => m[2]));
  const loaded = new Map<string, unknown>();
  await Promise.all(
    [...specifiers].map(async (specifier) => {
      const load = LIVE_MODULES[specifier];
      if (!load) throw new Error(`Module non disponible dans l'éditeur : "${specifier}"`);
      loaded.set(specifier, await load());
    }),
  );

  const demoModule = { exports: {} as Record<string, unknown> };
  const require = (specifier: string) => loaded.get(specifier);
  // The code is the reader's own, run in their own page, like any playground.
  new Function("require", "module", "exports", code)(require, demoModule, demoModule.exports);

  const component = demoModule.exports.default;
  if (typeof component !== "function" && (typeof component !== "object" || component === null)) {
    throw new Error("Le code doit avoir un export default : le composant à afficher.");
  }
  return component as ComponentType;
}
