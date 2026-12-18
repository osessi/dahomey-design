import { allDu, DU, type Du, type DuReading } from "@/lib/fa";

/** The 256 signs, principal signs first (see allDu). */
export const SIGNS: readonly DuReading[] = allDu();

export const SIGN_TOTAL = SIGNS.length;

/** A column written with I and II, top to bottom: "II I I II". */
export const columnText = (d: Du) => d.column.map((m) => (m === 1 ? "I" : "II")).join(" ");

/** The signs that hold `du` in either column: its principal sign and 30 derived ones. */
export function signsWith(du: Du | null, signs: readonly DuReading[] = SIGNS): readonly DuReading[] {
  return du ? signs.filter((s) => s.right === du || s.left === du) : signs;
}

/**
 * Cardinal points of the first four du, which the four carved heads of the
 * Fa tray stand for: Maupoil 1943, p. 201, quoted by Sogbossi 2021.
 */
const CARDINAL: Record<string, string> = { Gbe: "l'est", Yeku: "l'ouest", Woli: "le sud", Di: "le nord" };

/** The principal sign drawn by the column `column` turned upside down. */
const flipped = (d: Du) => DU.find((o) => o.column.join("") === [...d.column].reverse().join(""))!;
/** The principal sign drawn by the column `column` with single and double marks swapped. */
const inverse = (d: Du) => DU.find((o) => o.column.join("") === d.column.map((m) => 3 - m).join(""))!;

/**
 * A short, factual description of a principal sign: its rank, its figure, its
 * Yoruba equivalent and how its figure relates to the others. No reading or
 * meaning: those belong to the diviners and are not reproduced here.
 */
export function describeDu(d: Du): string {
  const name = `${d.fon}-Medji`;
  const parts = [
    `${d.rank === 1 ? "Premier" : `${d.rank}ᵉ`} des seize signes principaux, ${name} trace deux fois la colonne ${columnText(d)}. Son équivalent yoruba est ${d.yoruba}.`,
  ];
  const f = flipped(d);
  if (f === d) {
    parts.push(`Sa figure se lit de même à l'envers ; en échangeant marques simples et doubles, elle donne ${inverse(d).fon}-Medji.`);
  } else {
    parts.push(`Retournée de haut en bas, sa figure donne ${f.fon}-Medji.`);
  }
  if (CARDINAL[d.fon])
    parts.push(
      `D'après Maupoil (1943, p. 201), cité par Sogbossi (2021), les quatre têtes sculptées du plateau de Fa figurent les quatre premiers signes et les points cardinaux : ${d.fon}-Medji y répond à ${CARDINAL[d.fon]}.`,
    );
  return parts.join(" ");
}

export type Source = { label: string; detail: string; href?: string };

/** What the page and the data rely on. */
export const SOURCES: readonly Source[] = [
  {
    label: "Bernard Maupoil, La géomancie à l'ancienne Côte des Esclaves",
    detail:
      "Paris, Institut d'ethnologie, 1943. Ordre fon des seize signes, définition des signes-mères (dù nɔ, Fa Méji) et des 240 dù-vi, lecture de droite à gauche (p. 421-422), points cardinaux des quatre premiers signes (p. 201).",
  },
  {
    label: "Hippolyte Brice Sogbossi, « Bernard Maupoil nas trilhas do conhecimento do universo cósmico daomeano »",
    detail: "Afro-Ásia, n° 64, 2021, p. 665-681. Compte rendu qui confronte la traduction de 2020 à l'original et en cite les passages repris ici.",
    href: "https://doi.org/10.9771/aa.v0i64.46509",
  },
  {
    label: "William Bascom, Ifa Divination: Communication between Gods and Men in West Africa",
    detail: "Bloomington, Indiana University Press, 1969. Les odù yoruba, leur ordre et leurs figures.",
  },
  {
    label: "UNESCO, « Le système de divination Ifa »",
    detail: "Élément du Nigéria sur la Liste représentative du patrimoine culturel immatériel de l'humanité : proclamé en 2005, inscrit en 2008.",
    href: "https://ich.unesco.org/fr/RL/le-systeme-de-divination-ifa-00146",
  },
];
