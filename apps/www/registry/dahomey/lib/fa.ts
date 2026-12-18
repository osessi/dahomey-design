/**
 * Fa signs: the model behind FaSign, FaLoader and AvatarDu.
 *
 * In Fa, the divination system of the Fon people of Benin, a sign (du) is
 * drawn as two columns of four marks; each mark is single (I) or double (II).
 * That gives 2^8 = 256 signs.
 *
 * Marks are stored left column top to bottom, then right column top to
 * bottom. As a number, the first mark is the most significant bit and a
 * double mark is a 1: index 0 is all single marks, 255 all double marks.
 *
 * Names. Only the sixteen principal signs carry data here (see DU below),
 * each with its documented source. No reading, meaning or prophecy is given
 * for any sign: those belong to the diviners (bokɔnɔ) and vary between
 * lineages.
 */

/** A mark: 1 = single (I), 2 = double (II). */
export type Mark = 1 | 2;

/** Eight marks: left column top to bottom, then right column top to bottom. */
export type FaSign = [Mark, Mark, Mark, Mark, Mark, Mark, Mark, Mark];

export const SIGN_COUNT = 256;

/** Index (0-255) of a sign. */
export function signToIndex(sign: FaSign): number {
  return sign.reduce<number>((n, mark) => (n << 1) | (mark - 1), 0);
}

/** Sign at an index (0-255). */
export function signFromIndex(index: number): FaSign {
  if (!Number.isInteger(index) || index < 0 || index >= SIGN_COUNT) {
    throw new RangeError(`Fa sign index must be an integer from 0 to 255, got ${index}`);
  }
  return Array.from({ length: 8 }, (_, i) => (((index >> (7 - i)) & 1) + 1) as Mark) as FaSign;
}

/** Sign as eight bits, `1` for a double mark: `[2,1,2,2,1,1,2,1]` → `"10110010"`. */
export function signToBits(sign: FaSign): string {
  return sign.map((mark) => mark - 1).join("");
}

/** Sign from eight bits, `1` for a double mark. */
export function signFromBits(bits: string): FaSign {
  if (!/^[01]{8}$/.test(bits)) throw new RangeError(`Expected eight bits, got "${bits}"`);
  return signFromIndex(parseInt(bits, 2));
}

/**
 * 32-bit hash of a string, used to derive signs and colours from names.
 *
 * The input is trimmed, lower-cased and NFC-normalised, so "Sêssi", " sêssi"
 * and a decomposed "ê" all agree. FNV-1a over code points, then the
 * MurmurHash3 finaliser so that the low byte (the sign) is evenly spread
 * even for short, similar strings like "user-1", "user-2".
 */
export function faHash(input: string): number {
  let h = 0x811c9dc5;
  for (const char of input.trim().normalize("NFC").toLowerCase()) {
    h = Math.imul(h ^ char.codePointAt(0)!, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Deterministic sign for a string (a name, an id…), evenly spread over the 256 signs. */
export function signFromString(input: string): FaSign {
  return signFromIndex(faHash(input) & 0xff);
}

/* -------------------------------------------------------------------------- */
/* The sixteen principal signs (du nɔ, « signes-mères »)                       */
/* -------------------------------------------------------------------------- */

/*
 * Sources:
 *
 * [Maupoil] Bernard Maupoil, « La géomancie à l'ancienne Côte des Esclaves »,
 *   Paris, Institut d'ethnologie, 1943 (Travaux et mémoires XLII). The Fon
 *   order of the sixteen du; a sign whose two columns are equal is a
 *   « signe-mère » (du nɔ), « signe-tête » (du ta) or « Fa Méji »; the other
 *   16 × 15 = 240 are « du-vi » (derived signs); signs are read from right to
 *   left (pp. 421-422); the first four du stand for the cardinal points:
 *   Gbe-Méji east, Yeku-Méji west, Woli-Méji south, Di-Méji north (p. 201).
 *   Quoted from the review below, which checks the 2020 Portuguese
 *   translation against the original:
 * [Sogbossi] Hippolyte Brice Sogbossi, « Bernard Maupoil nas trilhas do
 *   conhecimento do universo cósmico daomeano », Afro-Ásia 64 (2021),
 *   pp. 665-681, https://doi.org/10.9771/aa.v0i64.46509
 * [Bascom] William Bascom, « Ifa Divination: Communication between Gods and
 *   Men in West Africa », Bloomington, Indiana University Press, 1969. The
 *   Yoruba odù, their order and their figures.
 *
 * The figures below are the ones given for the Yoruba odù and the Fon du
 * alike (Fa is the Fon form of Ifá); they also agree with the tables of the
 * English and French Wikipedia articles « Ifá ». Fon spellings vary between
 * authors and temples (Wɛnlɛn / Winlin, Aklan / Akla, Trukpɛn / Trukpin,
 * Lɛtɛ / Lete, Cɛ / Tché); the usual variants are kept in `variants`.
 */

/** Four marks of one column, top to bottom. */
export type FaColumn = [Mark, Mark, Mark, Mark];

export type Du = {
  /** Rank in the canonical order, 1-16. */
  rank: number;
  /** Fon short name, used to compose the names of the 240 derived signs. */
  fon: string;
  /** Other spellings of the Fon name found in the sources. */
  variants: readonly string[];
  /** Yoruba equivalent (odù). */
  yoruba: string;
  /** The column, top to bottom: 1 = single (I), 2 = double (II). */
  column: FaColumn;
};

// Entries are frozen: DU_BY_COLUMN and DU_BY_NAME are computed once from them.
const du = (rank: number, fon: string, variants: string[], yoruba: string, column: string): Du =>
  Object.freeze({
    rank,
    fon,
    variants: Object.freeze(variants),
    yoruba,
    column: Object.freeze(column.split(" ").map((m) => (m === "I" ? 1 : 2))) as unknown as FaColumn,
  });

/** The sixteen principal signs, in the canonical order [Maupoil, Bascom]. */
export const DU: readonly Du[] = Object.freeze([
  du(1, "Gbe", ["Gbé"], "Ogbe", "I I I I"),
  du(2, "Yeku", ["Yèku", "Yɛku"], "Oyeku", "II II II II"),
  du(3, "Woli", [], "Iwori", "II I I II"),
  du(4, "Di", [], "Odi", "I II II I"),
  du(5, "Loso", ["Losso"], "Irosun", "I I II II"),
  du(6, "Winlin", ["Wɛnlɛn", "Wenlen", "Wlin", "Wele"], "Owonrin", "II II I I"),
  du(7, "Abla", [], "Obara", "I II II II"),
  du(8, "Akla", ["Aklan"], "Okanran", "II II II I"),
  du(9, "Guda", [], "Ogunda", "I I I II"),
  du(10, "Sa", [], "Osa", "II I I I"),
  du(11, "Ka", [], "Ika", "II I II II"),
  du(12, "Trukpin", ["Trukpɛn", "Trukpen", "Turukpe"], "Oturupon", "II II I II"),
  du(13, "Tula", [], "Otura", "I II I I"),
  du(14, "Lete", ["Lɛtɛ"], "Irete", "I I II I"),
  du(15, "Tché", ["Cɛ", "Ce", "Che", "She"], "Ose", "I II I II"),
  du(16, "Fu", [], "Ofun", "II I II I"),
]);

/** Suffix of a principal sign's name: Gbe-Medji, « Gbe doubled ». Also written Méji, Meji. */
export const MEDJI = "Medji";

/** A sign read as Fa reads it: its right column, then its left column. */
export type DuReading = {
  /** The sign's index, 0-255 (see signToIndex). */
  index: number;
  marks: FaSign;
  /** Principal sign of the right column, read first. */
  right: Du;
  /** Principal sign of the left column. */
  left: Du;
  /** True for the sixteen principal signs, whose two columns are equal. */
  principal: boolean;
  /**
   * Fon name: « Gbe-Medji » for a principal sign; for the 240 derived signs,
   * the right column's name then the left column's, « Gbe-Yeku » [Maupoil:
   * signs are read from right to left].
   */
  name: string;
};

const columnKey = (column: readonly Mark[]) => column.join("");
const DU_BY_COLUMN = new Map(DU.map((d) => [columnKey(d.column), d]));

/** The principal sign drawn by one column. Every one of the 16 columns is one. */
export function duOfColumn(column: readonly Mark[]): Du {
  const found = DU_BY_COLUMN.get(columnKey(column));
  if (!found) throw new RangeError(`Not a Fa column: ${column.join(",")}`);
  return found;
}

/** The sign made of `right` (read first) and `left`. */
export function signFromDu(right: Du, left: Du): FaSign {
  return [...left.column, ...right.column] as FaSign;
}

/** The Fon name of the sign with `right` and `left` columns. */
export function duName(right: Du, left: Du): string {
  return right === left ? `${right.fon}-${MEDJI}` : `${right.fon}-${left.fon}`;
}

/** Reads a sign (marks or index): its two components and its Fon name. */
export function readDu(sign: FaSign | number): DuReading {
  const marks = typeof sign === "number" ? signFromIndex(sign) : sign;
  const left = duOfColumn(marks.slice(0, 4));
  const right = duOfColumn(marks.slice(4));
  return { index: signToIndex(marks), marks, right, left, principal: right === left, name: duName(right, left) };
}

/**
 * The 256 signs in reading order: the sixteen principal signs first, in the
 * canonical order, then the 240 derived signs grouped by their right column
 * (Gbe-Yeku, Gbe-Woli… then Yeku-Gbe…). This grouping is a reading aid, not
 * a ranking of the derived signs, whose order varies between lineages.
 */
export function allDu(): DuReading[] {
  const principals = DU.map((d) => readDu(signFromDu(d, d)));
  const derived = DU.flatMap((right) => DU.filter((left) => left !== right).map((left) => readDu(signFromDu(right, left))));
  return [...principals, ...derived];
}

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/ɛ/g, "e")
    .replace(/ɔ/g, "o")
    .toLowerCase()
    .trim();

const DU_BY_NAME = new Map<string, Du>(
  DU.flatMap((d) => [d.fon, d.yoruba, ...d.variants].map((n) => [fold(n), d] as const)),
);

/**
 * Every Fon name, Yoruba name and variant points to one principal sign, in a
 * single namespace: so « Gbe-Oyeku » (Fon then Yoruba) is read too.
 * The sign of a name: « Gbe-Yeku », « Gbe-Medji », « Gbe Méji », « Ogbe »
 * (a principal sign alone); two names are read right column first. Case,
 * accents and the
 * spelling variants of DU are ignored. Throws on an unknown name.
 */
export function signFromName(name: string): FaSign {
  const parts = fold(name)
    .split(/[\s\-_]+/)
    .filter(Boolean);
  if (parts[0] === "eji") parts.shift(); // Eji-Ogbe
  if (parts.length === 1) parts.push(parts[0]);
  if (parts.length === 2 && ["medji", "meji", "mendji", "menji"].includes(parts[1])) parts[1] = parts[0];
  const [right, left] = parts.map((p) => DU_BY_NAME.get(p));
  if (parts.length !== 2 || !right || !left) throw new RangeError(`Unknown Fa sign name: "${name}"`);
  return signFromDu(right, left);
}

/**
 * The sign of a pattern: eight marks, left column top to bottom then right
 * column, written 1/2 or I/II; spaces, `|`, `/` and `-` separate marks or
 * columns: "1111 2222", "I I I I | II II II II", "11112222".
 */
export function signFromPattern(pattern: string): FaSign {
  const marks = /[Ii]/.test(pattern)
    ? pattern
        .split(/[\s|/\-,]+/)
        .filter(Boolean)
        .map((m) => (m.toUpperCase() === "I" ? 1 : m.toUpperCase() === "II" ? 2 : 0))
    : [...pattern.replace(/[\s|/\-,]+/g, "")].map((c) => (c === "1" ? 1 : c === "2" ? 2 : 0));
  if (marks.length !== 8 || marks.includes(0)) throw new RangeError(`Expected eight marks (1/2 or I/II), got "${pattern}"`);
  return marks as FaSign;
}

/** A sign's pattern as eight digits, left column then right: "1111 2222". */
export function signToPattern(sign: FaSign): string {
  return `${sign.slice(0, 4).join("")} ${sign.slice(4).join("")}`;
}
