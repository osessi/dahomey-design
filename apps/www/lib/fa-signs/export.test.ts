import { describe, expect, it } from "vitest";
import { readDu, signFromName } from "@/lib/fa";
import { componentOf, faInstallCommand, slugOf, toReact, usageSnippet } from "./export";

const gbeYeku = readDu(signFromName("Gbe-Yeku"));
const fuTche = readDu(signFromName("Fu-Tché"));

describe("Fa sign export", () => {
  it("names files and components without accents", () => {
    expect(slugOf(gbeYeku)).toBe("gbe-yeku");
    expect(slugOf(fuTche)).toBe("fu-tche");
    expect(componentOf(fuTche)).toBe("FuTche");
  });

  it("installs the fa-sign item", () => {
    expect(faInstallCommand()).toBe("pnpm dlx shadcn@latest add @dahomey/fa-sign");
    expect(faInstallCommand({ url: true })).toMatch(/^pnpm dlx shadcn@latest add https?:\/\/.+\/r\/fa-sign\.json$/);
  });

  it("shows the usage by name and by pattern", () => {
    const s = usageSnippet(gbeYeku);
    expect(s).toContain('<FaSign name="Gbe-Yeku"');
    expect(s).toContain('<FaSign pattern="2222 1111" />');
  });

  it("writes a self-contained React component", () => {
    const code = toReact(gbeYeku);
    expect(code).toContain('export function GbeYeku(props: React.ComponentProps<"svg">) {');
    expect(code).toContain("{...props}");
    expect(code).toContain("<title>Gbe-Yeku</title>");
    expect(code.match(/<rect /g)).toHaveLength(12);
  });
});
