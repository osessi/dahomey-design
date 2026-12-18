import { describe, expect, it } from "vitest";
import { getItems, type ItemMeta } from "@/lib/registry";
import { itemUrl } from "@/lib/site/install";
import { MAX_RESULTS, answer, installAllCommand, installCommand, normalize } from "./answer";

const item = (name: string, title: string, category: ItemMeta["category"], description: string, tags: string[]): ItemMeta => ({
  name,
  title,
  description,
  category,
  pro: false,
  isNew: false,
  updatedAt: "2026-12-01",
  tags,
});

// A library with the v1 components the site will ship, plus the real registry items.
const fixtures: ItemMeta[] = [
  item("input", "Input", "formulaires", "A text field with label, hint and error states.", ["input", "field", "text", "form"]),
  item("button", "Button", "formulaires", "Triggers an action. Six variants, three sizes, a Fa sign while loading.", ["button", "action", "cta", "submit"]),
  item("switch", "Switch", "formulaires", "A toggle between on and off.", ["switch", "toggle", "boolean"]),
  item("checkbox", "Checkbox", "formulaires", "Check one or many options.", ["checkbox", "check", "form"]),
  item("dialog", "Dialog", "affichage", "A modal window over the page, with focus trap.", ["dialog", "modal", "overlay"]),
  item("tabs", "Tabs", "affichage", "Switch between panels of content.", ["tabs", "panels", "navigation"]),
  item("toast", "Toast", "affichage", "A short notification that stacks and disappears.", ["toast", "notification", "alert", "snackbar"]),
  item("badge", "Badge", "affichage", "A small status label.", ["badge", "label", "status", "tag"]),
  ...getItems(),
];

const names = (query: string, items = fixtures) => answer(query, items).results.map((r) => r.name);

describe("normalize", () => {
  it("lowercases and strips accents", () => {
    expect(normalize("Fenêtre MODALE à côté")).toBe("fenetre modale a cote");
  });
});

describe("answer", () => {
  it("finds Button first for « bouton » (brief)", () => {
    expect(names("bouton")[0]).toBe("button");
  });

  it("says so and returns nothing when nothing matches (brief)", () => {
    const res = answer("xylophone quantique", fixtures);
    expect(res.results).toEqual([]);
    expect(res.text).toMatch(/rien/i);
    expect(res.text).toContain("xylophone quantique");
  });

  it("returns at most five results", () => {
    expect(answer("orbe", fixtures).results.length).toBeLessThanOrEqual(MAX_RESULTS);
    expect(MAX_RESULTS).toBe(5);
  });

  it("matches English words directly, on title, tags and description", () => {
    expect(names("button")[0]).toBe("button");
    expect(names("snackbar")[0]).toBe("toast");
    expect(names("focus trap")[0]).toBe("dialog");
  });

  it("is accent-insensitive", () => {
    expect(names("fenetre")[0]).toBe("dialog");
    expect(names("fenêtre")[0]).toBe("dialog");
    expect(names("thème")).toEqual(names("theme"));
  });

  it.each([
    ["bouton", "button"],
    ["boutons", "button"],
    ["une modale", "dialog"],
    ["notification", "toast"],
    ["des onglets", "tabs"],
    ["interrupteur", "switch"],
    ["case à cocher", "checkbox"],
    ["champ de texte", "input"],
    ["avatar", "avatar"],
    ["des avatars pour mon équipe", "avatar"],
    ["un chargement élégant", "fa-loader"],
    ["orbe", "orb"],
    ["une orbe qui écoute", "orb-listening"],
    ["signe du Fa", "fa-sign"],
  ])("maps the French « %s » to %s", (query, expected) => {
    expect(names(query)[0]).toBe(expected);
  });

  it("searches by category", () => {
    const res = names("formulaires");
    expect(res.length).toBeGreaterThan(0);
    for (const name of res) expect(fixtures.find((i) => i.name === name)!.category).toBe("formulaires");
  });

  it("tolerates a small typo", () => {
    expect(names("buton")[0]).toBe("button");
    expect(names("loadr")[0]).toBe("fa-loader");
  });

  it("ranks the complete orb before its single-state variants", () => {
    const res = names("orb");
    expect(res[0]).toBe("orb");
    expect(res.every((n) => n.startsWith("orb"))).toBe(true);
  });

  it("does not invent matches from stopwords alone", () => {
    expect(answer("un de la pour", fixtures).results).toEqual([]);
  });

  it("cuts a long query short when quoting it back", () => {
    const long = `bouton ${"tres ".repeat(40)}long`;
    const res = answer(long, fixtures);
    expect(res.results[0]!.name).toBe("button");
    expect(res.text).not.toContain(long);
    expect(res.text).toContain("…");
    expect(res.text.length).toBeLessThan(140);
  });

  it("asks for a request when the query is empty", () => {
    const res = answer("   ", fixtures);
    expect(res.results).toEqual([]);
    expect(res.text.length).toBeGreaterThan(0);
  });

  it("answers in French and counts what it found", () => {
    expect(answer("bouton", fixtures).text).toMatch(/bibliothèque/);
    expect(answer("orbe", fixtures).text).toMatch(/5 éléments/);
    const res = answer("interrupteur", fixtures);
    expect(res.text).toContain(`${res.results.length} élément${res.results.length > 1 ? "s" : ""}`);
  });

  it("works on the real registry", () => {
    expect(names("chargement", getItems())[0]).toBe("fa-loader");
  });
});

describe("installCommand", () => {
  it("copies the full-URL form, which works without declaring @dahomey", () => {
    expect(installCommand("button")).toBe(`pnpm dlx shadcn@latest add ${itemUrl("button")}`);
  });
});

describe("installAllCommand", () => {
  it("installs several items in one command, each once", () => {
    expect(installAllCommand(["button", "card", "button"])).toBe(
      `pnpm dlx shadcn@latest add ${itemUrl("button")} ${itemUrl("card")}`,
    );
  });
});
