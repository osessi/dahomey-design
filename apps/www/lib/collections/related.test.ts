import { describe, expect, it } from "vitest";
import { nearest, sharedItem } from "./related";

describe("nearest", () => {
  const pool = ["a", "b", "c", "d", "e", "f"];
  it("takes the items just after and just before, nearest first, never the item itself", () => {
    expect(nearest(pool, "c", 4)).toEqual(["d", "b", "e", "a"]);
  });
  it("wraps at the ends and stops at the pool's size", () => {
    expect(nearest(pool, "a", 3)).toEqual(["b", "f", "c"]);
    expect(nearest(pool, "a", 20)).toHaveLength(5);
    expect(nearest(["only"], "only", 8)).toEqual([]);
  });
});

describe("sharedItem", () => {
  it("reads the page's own parameter, else the short ?i=", () => {
    expect(sharedItem(new URLSearchParams("logo=github"), "logo")).toBe("github");
    expect(sharedItem(new URLSearchParams("i=github"), "logo")).toBe("github");
    expect(sharedItem(new URLSearchParams("q=git"), "logo")).toBeNull();
  });
});
