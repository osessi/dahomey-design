import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { consumerSource } from "./consumer-paths";
import { compileDemo } from "./live-compile";
import { LIVE_MODULES } from "./live-modules";

describe("compileDemo", () => {
  it("compiles TSX with imports and returns the default export", async () => {
    const Demo = await compileDemo(`
      import * as React from "react";
      import { cn } from "@/lib/utils";
      type Props = { label?: string };
      export default function Demo({ label = "Hi" }: Props) {
        const [n] = React.useState(1);
        return <span className={cn("a", "b")}>{label} {n}</span>;
      }
    `);
    expect(typeof Demo).toBe("function");
    expect(Demo.name).toBe("Demo");
  });

  it("rejects modules outside the allowed list", async () => {
    await expect(compileDemo(`import fs from "node:fs"; export default () => String(fs);`)).rejects.toThrow(
      /node:fs/,
    );
  });

  it("asks for a default export", async () => {
    await expect(compileDemo(`export function Demo() { return null }`)).rejects.toThrow(/export default/);
  });

  it("reports syntax errors", async () => {
    await expect(compileDemo(`export default function Demo() { return <div> }`)).rejects.toThrow();
  });

  it("resolves every import of every demo, as shown with the project's paths", () => {
    const dir = join(__dirname, "../../registry/dahomey/examples");
    for (const file of readdirSync(dir)) {
      const code = consumerSource(readFileSync(join(dir, file), "utf8"));
      for (const [, specifier] of code.matchAll(/from\s+"([^"]+)"/g)) {
        expect(Object.hasOwn(LIVE_MODULES, specifier), `${file}: ${specifier}`).toBe(true);
      }
    }
  });
});
