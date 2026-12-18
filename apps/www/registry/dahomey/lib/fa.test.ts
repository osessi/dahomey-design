import { describe, expect, it } from "vitest";
import {
  allDu,
  DU,
  duName,
  type FaSign,
  faHash,
  readDu,
  SIGN_COUNT,
  signFromDu,
  signFromName,
  signFromPattern,
  signToPattern,
  signFromBits,
  signFromIndex,
  signFromString,
  signToBits,
  signToIndex,
} from "./fa";

const all = Array.from({ length: 256 }, (_, i) => signFromIndex(i));

describe("Fa sign model", () => {
  it("signFromString is deterministic", () => {
    const a = signFromString("osessi");
    expect(signFromString("osessi")).toEqual(a);
    expect(signFromString("osessi")).toEqual(a);
    expect(a).toHaveLength(8);
    for (const mark of a) expect([1, 2]).toContain(mark);
  });

  it("normalises case, surrounding spaces and Unicode form", () => {
    expect(signFromString("  Sêssi ")).toEqual(signFromString("sêssi"));
    // "ê" precomposed (NFC) vs "e" + combining circumflex (NFD).
    expect(signFromString("Sêssi")).toEqual(signFromString("Sêssi"));
  });

  it("signFromIndex(signToIndex(s)) round-trips for all 256 signs", () => {
    for (const s of all) expect(signFromIndex(signToIndex(s))).toEqual(s);
    for (let i = 0; i < 256; i++) expect(signToIndex(signFromIndex(i))).toBe(i);
  });

  it("256 distinct indices give 256 distinct signs", () => {
    expect(new Set(all.map((s) => s.join(""))).size).toBe(256);
  });

  it("orders marks left column top to bottom, then right column", () => {
    expect(signFromIndex(0)).toEqual([1, 1, 1, 1, 1, 1, 1, 1]);
    expect(signFromIndex(255)).toEqual([2, 2, 2, 2, 2, 2, 2, 2]);
    // The first mark (top of the left column) is the most significant bit.
    expect(signFromIndex(0b10000000)).toEqual([2, 1, 1, 1, 1, 1, 1, 1]);
    expect(signFromIndex(0b00000001)).toEqual([1, 1, 1, 1, 1, 1, 1, 2]);
  });

  it("converts to and from a bit string", () => {
    const s: FaSign = [2, 1, 2, 2, 1, 1, 2, 1];
    expect(signToBits(s)).toBe("10110010");
    expect(signFromBits("10110010")).toEqual(s);
    expect(() => signFromBits("1011")).toThrow();
    expect(() => signFromIndex(256)).toThrow();
    expect(() => signFromIndex(-1)).toThrow();
  });

  it("spreads strings evenly over the 256 signs", () => {
    const n = 256 * 200;
    const counts = new Array<number>(256).fill(0);
    for (let i = 0; i < n; i++) counts[signToIndex(signFromString(`user-${i}`))]++;
    const expected = n / 256;
    const chi2 = counts.reduce((sum, c) => sum + (c - expected) ** 2 / expected, 0);
    // 255 degrees of freedom: the 99.9th percentile is about 330.
    expect(chi2).toBeLessThan(330);
    expect(Math.min(...counts)).toBeGreaterThan(0);
  });

  it("faHash is a 32-bit unsigned integer", () => {
    const h = faHash("osessi");
    expect(Number.isInteger(h)).toBe(true);
    expect(h).toBeGreaterThanOrEqual(0);
    expect(h).toBeLessThan(2 ** 32);
  });
});

describe("the sixteen principal signs", () => {
  it("are sixteen distinct columns, ranked 1 to 16", () => {
    expect(DU).toHaveLength(16);
    expect(DU.map((d) => d.rank)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
    expect(new Set(DU.map((d) => d.column.join(""))).size).toBe(16);
  });

  it("follow the canonical order with their documented figures", () => {
    const table = DU.map((d) => `${d.fon} ${d.yoruba} ${d.column.map((m) => (m === 1 ? "I" : "II")).join(" ")}`);
    expect(table).toEqual([
      "Gbe Ogbe I I I I",
      "Yeku Oyeku II II II II",
      "Woli Iwori II I I II",
      "Di Odi I II II I",
      "Loso Irosun I I II II",
      "Winlin Owonrin II II I I",
      "Abla Obara I II II II",
      "Akla Okanran II II II I",
      "Guda Ogunda I I I II",
      "Sa Osa II I I I",
      "Ka Ika II I II II",
      "Trukpin Oturupon II II I II",
      "Tula Otura I II I I",
      "Lete Irete I I II I",
      "Tché Ose I II I II",
      "Fu Ofun II I II I",
    ]);
  });

  it("pair up: each even-ranked sign is its predecessor turned upside down, or its inverse for the four symmetric ones", () => {
    for (let i = 0; i < 16; i += 2) {
      const [a, b] = [DU[i].column, DU[i + 1].column];
      const flipped = [...a].reverse();
      const inverse = a.map((m) => 3 - m);
      expect(i < 4 ? inverse : flipped).toEqual(b);
    }
  });
});

describe("the 256 signs", () => {
  const signs = allDu();

  it("are 256 unique patterns covering every index", () => {
    expect(signs).toHaveLength(SIGN_COUNT);
    expect(new Set(signs.map((s) => s.index)).size).toBe(256);
    expect(new Set(signs.map((s) => signToBits(s.marks))).size).toBe(256);
    expect(new Set(signs.map((s) => s.name)).size).toBe(256);
  });

  it("start with the sixteen principal signs, then 240 derived ones grouped by right column", () => {
    expect(signs.filter((s) => s.principal)).toHaveLength(16);
    expect(signs.slice(0, 16).every((s) => s.principal)).toBe(true);
    expect(signs.slice(0, 16).map((s) => s.right.rank)).toEqual(DU.map((d) => d.rank));
    expect(signs.slice(16).map((s) => s.name).slice(0, 3)).toEqual(["Gbe-Yeku", "Gbe-Woli", "Gbe-Di"]);
    expect(signs.at(-1)!.name).toBe("Fu-Tché");
    for (const s of signs.slice(16)) expect(s.right).not.toBe(s.left);
  });

  it("every index reads back to the same marks", () => {
    for (let i = 0; i < 256; i++) {
      const r = readDu(i);
      expect(signFromDu(r.right, r.left)).toEqual(signFromIndex(i));
    }
  });
});

describe("names", () => {
  const [gbe, yeku] = DU;

  it("a principal sign is its name doubled: Gbe-Medji", () => {
    expect(duName(gbe, gbe)).toBe("Gbe-Medji");
    expect(readDu([1, 1, 1, 1, 1, 1, 1, 1]).name).toBe("Gbe-Medji");
    expect(readDu(255).name).toBe("Yeku-Medji");
  });

  it("a derived sign is named right column first, then left", () => {
    // Right column all single (Gbe), left column all double (Yeku).
    const sign: FaSign = [2, 2, 2, 2, 1, 1, 1, 1];
    const r = readDu(sign);
    expect(r.right).toBe(gbe);
    expect(r.left).toBe(yeku);
    expect(r.name).toBe("Gbe-Yeku");
    expect(signFromDu(gbe, yeku)).toEqual(sign);
    expect(readDu([1, 1, 1, 1, 2, 2, 2, 2]).name).toBe("Yeku-Gbe");
  });

  it("reads names back to signs, whatever the spelling", () => {
    for (const s of allDu()) expect(signFromName(s.name)).toEqual(s.marks);
    expect(signFromName("gbe yeku")).toEqual([2, 2, 2, 2, 1, 1, 1, 1]);
    expect(signFromName("Gbe-Méji")).toEqual(signFromIndex(0));
    expect(signFromName("Ogbe")).toEqual(signFromIndex(0));
    expect(signFromName("Eji-Ogbe")).toEqual(signFromIndex(0));
    expect(signFromName("Cɛ-Fu")).toEqual(signFromName("Tché-Fu"));
    expect(signFromName("Trukpɛn-Medji")).toEqual(signFromName("Oturupon"));
    expect(() => signFromName("Nope-Gbe")).toThrow(RangeError);
    expect(() => signFromName("Gbe-Yeku-Di")).toThrow(RangeError);
  });

  it("gives every name and variant to exactly one principal sign", () => {
    const fold = (n: string) => n.normalize("NFD").replace(/\p{M}/gu, "").replace(/ɛ/g, "e").toLowerCase();
    const owner = new Map<string, number>();
    for (const d of DU) {
      for (const n of [d.fon, d.yoruba, ...d.variants].map(fold)) {
        // A spelling may repeat within one sign (Gbé, Gbe), never across two.
        expect(owner.get(n) ?? d.rank).toBe(d.rank);
        owner.set(n, d.rank);
      }
    }
    // One namespace: a Fon and a Yoruba name can be mixed.
    expect(signFromName("Gbe-Oyeku")).toEqual(signFromName("Gbe-Yeku"));
  });

  it("keeps the table frozen", () => {
    expect(Object.isFrozen(DU)).toBe(true);
    expect(Object.isFrozen(DU[0].column)).toBe(true);
    expect(() => {
      (DU[0].column as unknown as number[])[0] = 2;
    }).toThrow(TypeError);
  });

  it("reads and writes patterns", () => {
    expect(signFromPattern("2222 1111")).toEqual([2, 2, 2, 2, 1, 1, 1, 1]);
    expect(signFromPattern("22221111")).toEqual([2, 2, 2, 2, 1, 1, 1, 1]);
    expect(signFromPattern("II II II II | I I I I")).toEqual([2, 2, 2, 2, 1, 1, 1, 1]);
    expect(signToPattern([2, 2, 2, 2, 1, 1, 1, 1])).toBe("2222 1111");
    expect(() => signFromPattern("2221111")).toThrow(RangeError);
    expect(() => signFromPattern("2222 1113")).toThrow(RangeError);
    expect(() => signFromPattern("I I I | II")).toThrow(RangeError);
  });
});
