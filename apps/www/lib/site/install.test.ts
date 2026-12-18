import { describe, expect, it } from "vitest";
import registry from "@/registry.json";
import { addPrefix, installCommand, itemUrl, PACKAGE_MANAGERS, REGISTRIES_ENTRY, SITE_URL } from "./install";

describe("install commands", () => {
  it("reads the registry URL from registry.json", () => {
    expect(SITE_URL).toBe(registry.homepage);
    expect(itemUrl("button")).toBe(`${registry.homepage}/r/button.json`);
    expect(REGISTRIES_ENTRY).toContain(`${registry.homepage}/r/{name}.json`);
  });

  it("builds the @dahomey command for each package manager", () => {
    expect(PACKAGE_MANAGERS.map((pm) => installCommand(pm, "button"))).toEqual([
      "pnpm dlx shadcn@latest add @dahomey/button",
      "npx shadcn@latest add @dahomey/button",
      "yarn dlx shadcn@latest add @dahomey/button",
      "bunx --bun shadcn@latest add @dahomey/button",
    ]);
    expect(addPrefix("bun")).toBe("bunx --bun shadcn@latest add");
  });

  it("builds the full-URL command, which needs no setup", () => {
    const url = itemUrl("button");
    for (const pm of PACKAGE_MANAGERS) expect(installCommand(pm, "button", { url: true })).toBe(`${addPrefix(pm)} ${url}`);
  });
});
