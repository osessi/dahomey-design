import { describe, expect, it } from "vitest";
import { DU } from "@/lib/fa";
import { describeDu, SIGN_TOTAL, SIGNS, signsWith } from "./catalogue";

describe("Fa signs catalogue", () => {
  it("lists 256 signs", () => {
    expect(SIGN_TOTAL).toBe(256);
    expect(SIGNS).toHaveLength(256);
  });

  it("filters by principal sign: the principal itself and 30 derived signs", () => {
    for (const d of DU) {
      const shown = signsWith(d);
      expect(shown).toHaveLength(31);
      expect(shown.filter((s) => s.principal)).toHaveLength(1);
      expect(shown.every((s) => s.right === d || s.left === d)).toBe(true);
    }
    expect(signsWith(null)).toHaveLength(256);
  });

  it("describes each principal sign from its figure only", () => {
    expect(describeDu(DU[0])).toContain("Premier des seize signes principaux, Gbe-Medji trace deux fois la colonne I I I I.");
    expect(describeDu(DU[0])).toContain("donne Yeku-Medji");
    expect(describeDu(DU[0])).toContain("D'après Maupoil (1943, p. 201), cité par Sogbossi (2021)");
    expect(describeDu(DU[0])).toContain("l'est");
    expect(describeDu(DU[4])).not.toContain("Maupoil");
    expect(describeDu(DU[8])).toContain("Retournée de haut en bas, sa figure donne Sa-Medji.");
    expect(describeDu(DU[14])).toContain("Ose");
    for (const d of DU) expect(describeDu(d).length).toBeLessThan(450);
  });
});
