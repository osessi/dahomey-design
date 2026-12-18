import { describe, expect, it } from "vitest";
import { cn, tv } from "@/registry/dahomey/vipui/kit/tv";

// The stand-in for tailwind-variants the vip/ui components are imported with (kit/tv.ts).
describe("vip/ui tv()", () => {
  const button = tv({
    base: "inline-flex px-4",
    variants: { size: { sm: "h-8", md: "h-10" }, iconOnly: { true: "px-0" } },
    compoundVariants: [
      { size: "sm", iconOnly: false, class: "pl-2" },
      { size: ["sm", "md"], iconOnly: true, class: "w-10" },
    ],
    defaultVariants: { size: "md" },
  });

  it("applies the base, the defaults and the chosen variants", () => {
    expect(button()).toBe("inline-flex px-4 h-10");
    expect(button({ size: "sm" })).toBe("inline-flex px-4 h-8 pl-2");
  });

  it("reads an unset boolean variant as false, and matches compound lists", () => {
    expect(button({ size: "md", iconOnly: true })).toBe("inline-flex h-10 px-0 w-10");
  });

  it("merges class and className last, Tailwind conflicts resolved", () => {
    expect(button({ className: "h-12" })).toBe("inline-flex px-4 h-12");
    expect(cn("p-2", false, ["p-4"])).toBe("p-4");
  });

  it("extends a recipe", () => {
    const link = tv({ extend: button, base: "cursor-pointer" });
    expect(link({ size: "sm" })).toBe("inline-flex px-4 cursor-pointer h-8 pl-2");
  });
});
