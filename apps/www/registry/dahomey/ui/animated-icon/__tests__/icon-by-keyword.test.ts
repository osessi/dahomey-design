import { Envelope, Export, FilePdf, MagicWand, Receipt, SealCheck, Signature, HandCoins } from "@phosphor-icons/react/ssr";
import { describe, expect, it } from "vitest";
import { iconForText, iconsForList, matchingRules, normalizeText, type KeywordRule } from "../icon-by-keyword";

describe("icon-by-keyword", () => {
  it("ignores case and accents", () => {
    expect(normalizeText("Émargement À L’HEURE")).toBe("emargement a l'heure");
    expect(iconForText("FACTURATION récurrente")).toBe(Receipt);
  });

  it("matches keywords at the start of a word, in French and English", () => {
    expect(iconForText("Factur-X et facturation")).toBe(Receipt);
    expect(iconForText("Automatic invoice reminders")).not.toBe(SealCheck);
    expect(iconForText("Export CSV")).toBe(Export);
    expect(iconForText("Newsletter mensuelle")).toBe(Envelope);
  });

  it("needs the whole word for keywords of three letters or fewer", () => {
    expect(iconForText("Résumés par IA")).toBe(MagicWand);
    expect(iconForText("AI summaries")).toBe(MagicWand);
    expect(iconForText("Aide en ligne")).not.toBe(MagicWand);
    expect(iconForText("Airport transfers")).not.toBe(MagicWand);
    expect(iconForText("Rapports PDF")).toBe(FilePdf);
  });

  it("matches symbols anywhere", () => {
    expect(iconForText("À partir de 29€ par mois")).toBe(HandCoins);
  });

  it("tries the specific rules first", () => {
    expect(iconForText("Signature des documents")).toBe(Signature);
  });

  it("gives a line no rule knows the neutral seal", () => {
    expect(iconForText("Zzz")).toBe(SealCheck);
    expect(iconForText("Zzz", { fallback: "none" as unknown as typeof SealCheck })).toBe("none");
  });

  it("chooses a whole list together, so lines that share a subject get different icons when they can", () => {
    const lines = ["Signature électronique", "Signature et envoi par e-mail", "Signature des devis"];
    const one = lines.map((l) => iconForText(l));
    expect(new Set(one).size).toBe(1);
    const together = iconsForList(lines);
    expect(together).toHaveLength(3);
    expect(new Set(together).size).toBe(3);
    // The line with a single candidate keeps it.
    expect(together[0]).toBe(Signature);
  });

  it("keeps the best icon twice rather than a wrong one", () => {
    expect(iconsForList(["Export PDF", "Rapport PDF"]).filter((i) => i === FilePdf).length).toBeGreaterThan(0);
    expect(iconsForList(["Signature", "Signer"])).toEqual([Signature, Signature]);
  });

  it("takes custom rules and any icon type", () => {
    const rules: KeywordRule<string>[] = [
      { words: ["bell", "cloche"], icon: "bell" },
      { words: ["mail"], icon: "envelope" },
    ];
    expect(iconsForList(["Cloche du soir", "Mailbox", "Rien"], { rules, fallback: "dot" })).toEqual(["bell", "envelope", "dot"]);
    expect(matchingRules("mail cloche", rules).map((r) => r.icon)).toEqual(["bell", "envelope"]);
  });
});
