import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import registry from "../../registry-formbuilder.json";
import meta from "./formbuilder/meta.json";

const www = join(__dirname, "../..");
const dir = join(www, "registry/dahomey/formbuilder");
const files = readdirSync(dir).map((f) => join(dir, f));

describe("Form Builder import", () => {
  it("lists only what Dahomey lacks, each with a French title, a demo and a usage sub-section", () => {
    expect(meta.items.map((i) => i.slug).sort()).toEqual(["basketball-upload", "masked-input", "penalty-upload", "tree-select"]);
    for (const item of meta.items) {
      expect(item.title).not.toMatch(/Upload|Select|Input/);
      expect(item.demo).toBe(true);
      expect(item.usage).toBeTruthy();
    }
    // The Base UI popover and scroll area install with the tree select, unlisted.
    expect(registry.items.map((i) => i.name)).toEqual(expect.arrayContaining(["fb-popover", "fb-scroll-area"]));
  });

  it("keeps the MIT notice and plays the upload games in French", () => {
    for (const f of files) expect(readFileSync(f, "utf8")).toContain("Copyright (c) 2025 Hasan Harman. MIT licence.");
    const games = ["basketball-upload.tsx", "penalty-upload.tsx"].map((n) => readFileSync(join(dir, n), "utf8")).join("\n");
    expect(games).toContain("Téléverser un fichier");
    expect(games).not.toMatch(/'Upload a file'|'Nothing but net'|'Saved!'|'Pick a file'/);
    expect(readFileSync(join(www, "../../THIRD_PARTY.md"), "utf8")).toContain("<!-- import-registry:formbuilder -->");
  });
});
