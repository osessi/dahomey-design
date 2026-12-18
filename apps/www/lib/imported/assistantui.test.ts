import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { capRadii, dahomeySurfaces, dropShadows, relOf } from "../../../../scripts/import-registry/sources/assistantui.mjs";
import meta from "./assistantui/meta.json";
import registry from "../../registry-assistantui.json";

const read = (rel: string) => readFileSync(join(__dirname, "../../registry/dahomey/assistantui", rel), "utf8");
const allCode = () => registry.items.flatMap((i) => i.files.map((f) => read(f.path.replace("registry/dahomey/assistantui/", "")))).join("\n");

describe("assistant-ui import transforms", () => {
  it("places the repository's elements, utils, hooks and demos in the source folder", () => {
    expect(relOf("packages/ui/src/components/react/assistant-ui/elements/agent-plan.tsx")).toBe("elements/agent-plan.tsx");
    expect(relOf("apps/docs/components/demo/elements/agent-plan.tsx")).toBe("previews/agent-plan.tsx");
    expect(relOf("apps/docs/components/demo/hooks/use-demo.ts")).toBe("previews/hooks/use-demo.ts");
    expect(relOf("packages/ui/src/hooks/use-copy-to-clipboard.ts")).toBe("hooks/use-copy-to-clipboard.ts");
  });

  it("draws tinted surfaces without outlines, radii up to 12px and no shadows", () => {
    const surfaces = 'export const paper = "bg-background border border-border/60 dark:bg-popover";\nexport const live = "text-blue-500 dark:text-blue-400";';
    expect(dahomeySurfaces(surfaces)).toBe('export const paper = "bg-card text-card-foreground";\nexport const live = "text-primary";');
    expect(capRadii('"rounded-2xl rounded-t-3xl rounded-[20px] rounded-full"')).toBe('"rounded-xl rounded-t-xl rounded-[12px] rounded-full"');
    expect(dropShadows('const a = "p-2 shadow-sm bg-x";\n  boxShadow: 1, shadowColor: 2')).toBe('const a = "p-2 bg-x";\n  boxShadow: 1, shadowColor: 2');
  });
});

describe("assistant-ui catalogue", () => {
  it("lists every item with a French title, its scripted scene and a usage sub-section of Agents IA", () => {
    expect(meta.count).toBe(meta.items.length);
    for (const item of meta.items) {
      expect(item.demo).toBe(true);
      expect(item.files.some((f) => f.startsWith("previews/"))).toBe(true);
      expect((item as { usage?: string }).usage).toMatch(/^ia-/);
    }
    expect(meta.items.find((i) => i.slug === "message-queue")?.title).toBe("File des messages en attente");
  });

  it("runs offline: no assistant-ui runtime, cloud client or network call", () => {
    for (const item of registry.items) {
      for (const dep of item.dependencies ?? []) expect(dep).not.toMatch(/^@assistant-ui\/|^assistant-cloud$/);
    }
    const code = allCode();
    expect(code).not.toMatch(/from ["']@assistant-ui\//);
    expect(code).not.toMatch(/\bfetch\(|XMLHttpRequest|new WebSocket/);
  });

  it("shows neutral sample copy: no AI product, brand or real place names", () => {
    const scenes = registry.items.flatMap((i) => i.files.filter((f) => f.path.includes("/previews/")).map((f) => read(f.path.replace("registry/dahomey/assistantui/", "")))).join("\n");
    // The licence notice names the source (mandatory); the sample copy must not.
    const copy = scenes.replace(/\/\*\*[\s\S]*?\*\//g, "");
    expect(copy).not.toMatch(/\b(?:Opus|Sonnet|Haiku|GPT|ChatGPT|Claude|Gemini|GitHub|github\.com|Linear|Salesforce|Ferry Building|assistant-ui\.com)\b/);
  });

  it("check marks are Dahomey's rosette", () => {
    expect(allCode()).not.toMatch(/import \{[^}]*\bCheck(?:Icon)?\b[^}]*\} from "lucide-react"/);
  });
});
