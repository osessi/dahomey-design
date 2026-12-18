import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/eldoraui.curation.json";
import registry from "../../registry-eldoraui.json";
import meta from "./eldoraui/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/eldoraui", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");
const demo = (slug: string) => readFileSync(join(__dirname, "../../components/imported/demos/eldoraui", `${slug}.tsx`), "utf8");
const shown = (code: string) => code.replace(/^\s*\*.*$/gm, "").replace(/^import .*$/gm, "");

describe("Eldora UI import", () => {
  it("keeps the MIT notice in every file and lists curated items with French titles and a usage", () => {
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(files(item.slug)).toContain("Copyright (c) Mudunuri Bhaskara Karthikeya Varma. MIT licence.");
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
  });

  it("imports no branded device mockup or brand logo item", () => {
    const names = registry.items.map((i) => i.name.replace(/^eldoraui-/, ""));
    for (const banned of ["iphone-17-pro", "macbook-pro", "safari-browser", "ipad", "clerk-otp", "github-inline-comments", "integrations", "logo-cloud-01", "animated-frameworks", "orbit-rotation"]) {
      expect(names).not.toContain(banned);
    }
  });

  it("uses lucide icons, no react-icons or next-themes, and neutral sample copy", () => {
    for (const item of meta.items) {
      expect(files(item.slug)).not.toMatch(/react-icons|from "next-themes"|avatar\.vercel\.sh|fonts\.googleapis/);
      expect(shown(demo(item.slug))).not.toMatch(/[Ee]ldora|karthik|avatar\.vercel\.sh/);
    }
    expect(files("terminal")).toMatch(/from "lucide-react"/);
  });
});
