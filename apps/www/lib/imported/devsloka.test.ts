import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import curation from "../../../../scripts/import-registry/sources/devsloka.curation.json";
import registry from "../../registry-devsloka.json";
import meta from "./devsloka/meta.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/devsloka", rel), "utf8");
const files = (slug: string) => meta.items.find((i) => i.slug === slug)!.files.map(read).join("\n");
const demo = (slug: string) => readFileSync(join(__dirname, "../../components/imported/demos/devsloka", `${slug}.tsx`), "utf8");

describe("Devsloka UI import", () => {
  it("keeps the MIT notice in every file and lists curated items with French titles and a usage", () => {
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(files(item.slug)).toContain("Copyright (c) 2025 devsloka. MIT licence.");
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(registry.items.map((i) => i.name)).not.toContain("devsloka-use-debounce");
  });

  it("keeps the Fuzzy Mascot exactly as drawn: its own colours, shading and every shape", () => {
    const code = files("fuzzy-mascot");
    for (const colour of ["#F5A524", "#E46BD1", "#3FA7F0", "#F2394B", "#FFB627"]) expect(code).toContain(colour);
    expect(code).toContain("feGaussianBlur");
    expect(code).not.toContain("var(--primary)");
    // The source's own logo shape stays in the code but is not shown in the preview.
    expect(demo("fuzzy-mascot")).toContain('shape !== "devsloka"');
  });

  it("draws everything else with Dahomey's tokens: no glows, blurred backdrops or stock photos", () => {
    for (const item of meta.items.filter((i) => i.slug !== "fuzzy-mascot")) {
      const code = files(item.slug);
      expect(code).not.toMatch(/backdrop-blur|shadow-\[0_0_|images\.unsplash\.com/);
      expect(code).not.toContain("#0A6EFF");
    }
  });

  it("shows neutral sample copy: no brands, real people or the source's own marks", () => {
    for (const item of meta.items) {
      const shown = [files(item.slug), item.slug === "fuzzy-mascot" ? "" : ""].join("\n").replace(/^\s*\*.*$/gm, "");
      expect(shown).not.toMatch(/Continue with Google|Stripe|Notion graveyard|Slack digest|Airbnb|devsloka\.in|Priyanshu/);
    }
    for (const slug of ["availability-card", "profile-card", "dock-gallery", "arc-scroll-steps", "now-playing-card", "receipt-printer"]) {
      expect(demo(slug).replace(/^\s*\*.*$/gm, "")).not.toMatch(/Devsloka|DEVSLOKA|devsloka\.in|favicon|unsplash|githubusercontent/);
    }
    expect(demo("receipt-printer")).toContain('orderId={"\\u00234471"}');
  });
});
