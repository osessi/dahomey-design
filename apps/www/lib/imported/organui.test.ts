import { describe, expect, it } from "vitest";
import { placeholderIcons } from "../../../../scripts/import-registry/sources/organui.mjs";
import curation from "../../../../scripts/import-registry/sources/organui.curation.json";
import meta from "./organui/meta.json";
import registry from "../../registry-organui.json";

describe("OrganUI import", () => {
  it("swaps the icon placeholders for their lucide icons", () => {
    const out = placeholderIcons('import { IconPlaceholder } from "@/icons/icon-placeholder"\nconst a = <IconPlaceholder lucide="CheckIcon" tabler="IconCheck" hugeicons="Tick" phosphor="Check" remixicon="RiCheck" className="size-4" />');
    expect(out).toContain('import { CheckIcon } from "lucide-react"');
    expect(out).toContain('<CheckIcon className="size-4" />');
    expect(out).not.toContain("IconPlaceholder");
  });

  it("imports code only: no organ model, molecule structure or « coming soon » item", () => {
    const names = meta.items.map((i) => i.slug);
    for (const n of ["heart", "organ-viewer", "condition-viewer", "molecule-viewer", "melanoma", ...curation.soon]) expect(names).not.toContain(n);
    const files = JSON.stringify(registry.items);
    expect(files).not.toMatch(/\.glb|rcsb\.org|organui\.com\/models/);
  });

  it("lists each item with a French title; the clinical ones join « Santé et clinique »", () => {
    const fr: Record<string, string[]> = curation.fr;
    for (const item of meta.items) {
      expect(fr[item.slug]?.[0]).toBe(item.title);
      expect(item.usage).toBeTruthy();
    }
    expect(meta.items.filter((i) => i.usage === "sante-clinique").length).toBeGreaterThanOrEqual(10);
    expect(meta.items.find((i) => i.slug === "clinical-citation")?.usage).toBe("ia-citations");
  });
});
