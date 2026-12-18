import { describe, expect, it } from "vitest";
import { consumerSource, targetPath } from "./consumer-paths";

describe("consumer paths", () => {
  it("maps registry files to where shadcn writes them", () => {
    expect(targetPath("registry/dahomey/ui/button.tsx")).toBe("components/dahomey/button.tsx");
    expect(targetPath("registry/dahomey/ui/orb/orb.tsx")).toBe("components/dahomey/orb/orb.tsx");
    expect(targetPath("registry/dahomey/lib/fa.ts")).toBe("lib/fa.ts");
    expect(targetPath("registry/dahomey/lib/silver.css")).toBe("lib/silver.css");
  });

  it("rewrites internal imports to the project's aliases", () => {
    const code = [
      'import { FaLoader } from "@/registry/dahomey/ui/fa-loader";',
      'import "@/registry/dahomey/lib/silver.css";',
      'import { cn } from "@/lib/utils";',
    ].join("\n");
    expect(consumerSource(code)).toBe(
      ['import { FaLoader } from "@/components/dahomey/fa-loader";', 'import "@/lib/silver.css";', 'import { cn } from "@/lib/utils";'].join("\n"),
    );
    expect(consumerSource(code)).not.toContain("registry/dahomey");
  });
});
