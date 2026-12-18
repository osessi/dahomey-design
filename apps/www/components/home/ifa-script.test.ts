import { describe, expect, it } from "vitest";
import { getItem } from "@/lib/registry";
import { IFA_EXCHANGES, PHASE_ARC } from "./ifa-script";

describe("Ifa hero scene", () => {
  it("only suggests items that exist in the registry", () => {
    for (const { item } of IFA_EXCHANGES) expect(getItem(item), item).toBeDefined();
  });

  it("lights more of the ring as Ifa moves from listening to speaking", () => {
    expect(PHASE_ARC.listening).toBeLessThan(PHASE_ARC.consulting);
    expect(PHASE_ARC.consulting).toBeLessThan(PHASE_ARC.speaking);
  });
});
