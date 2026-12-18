/*
 * Picks an icon from the words of a label.
 *
 * Feature lists, bullet points and generated screens are free text: nothing in the data says
 * which icon goes with "Automatic payment reminders". Rather than the same check mark on every
 * line, the subject of each line is recognised from its words.
 *
 * Matching: case and accents are ignored ("Émargement" = "emargement"). A keyword matches the
 * start of a word, so "factur" finds "facture", "facturation" and "Factur-X"; keywords of three
 * letters or fewer ("ai", "pdf", "crm") must be the whole word, so "ai" never matches "aid".
 * Keywords that are not letters ("€", "$") match anywhere. Rules are tried in order and the
 * specific ones come first ("signature" before "document").
 *
 * `iconsForList` chooses for a whole list at once, so eight bullets that all mention a
 * signature do not all get the same icon.
 *
 * The default icons are Phosphor's server-safe build (@phosphor-icons/react/ssr, MIT): this file
 * runs in server and client components alike.
 */
import {
  BellRinging,
  Buildings,
  CalendarDots,
  Certificate,
  ChartLine,
  ChatCircle,
  ClipboardText,
  Clock,
  Database,
  DeviceMobile,
  Envelope,
  Export,
  FilePdf,
  FolderOpen,
  Globe,
  GraduationCap,
  HandCoins,
  Lightning,
  LinkSimple,
  Lock,
  MagicWand,
  MagnifyingGlass,
  MonitorPlay,
  Palette,
  Plugs,
  QrCode,
  Receipt,
  Robot,
  SealCheck,
  ShieldCheck,
  Signature,
  SquaresFour,
  Storefront,
  UsersThree,
  VideoCamera,
} from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";

/** One subject: the keywords that announce it (French and English) and its icon. */
export type KeywordRule<I = Icon> = { readonly words: readonly string[]; readonly icon: I };

/** The default subjects of a software product, French and English keywords, Phosphor icons. */
export const DEFAULT_KEYWORD_RULES: readonly KeywordRule<Icon>[] = [
  { words: ["qr code", "qr-code", "qrcode"], icon: QrCode },
  { words: ["signat", "signer", "signing", "e-sign", "eidas"], icon: Signature },
  { words: ["emargement", "presence", "assiduite", "attendance", "check-in", "roll call"], icon: ClipboardText },
  { words: ["lien", "link", "url"], icon: LinkSimple },
  { words: ["tableau de bord", "dashboard", "kanban", "pipeline", "statut", "status"], icon: SquaresFour },
  { words: ["pdf"], icon: FilePdf },
  { words: ["relance", "rappel", "notification", "alerte", "reminder", "alert"], icon: BellRinging },
  { words: ["temps reel", "real-time", "realtime", "suivi", "progression", "statisti", "analyti", "tracking", "rapport", "report", "kpi", "metric"], icon: ChartLine },
  { words: ["conform", "rgpd", "gdpr", "legal", "securit", "audit"], icon: ShieldCheck },
  { words: ["export", "telecharg", "download", "xlsx", "csv"], icon: Export },
  { words: ["e-mail", "email", "mail", "newsletter", "campagne", "campaign"], icon: Envelope },
  { words: ["certificat", "attestation", "diplom"], icon: Certificate },
  { words: ["apprenant", "stagiaire", "eleve", "etudiant", "formation", "learner", "student", "cours"], icon: GraduationCap },
  { words: ["ia", "ai", "intelligence artificielle", "genere", "generat", "automati"], icon: MagicWand },
  { words: ["factur", "paiement", "encaiss", "devis", "invoice", "payment", "billing", "receipt"], icon: Receipt },
  { words: ["prix", "tarif", "cout", "subvention", "price", "pricing", "cost", "grant", "€", "$"], icon: HandCoins },
  { words: ["session", "calendrier", "planning", "agenda", "rendez-vous", "planifi", "calendar", "schedul", "booking", "reservation"], icon: CalendarDots },
  { words: ["visio", "classe virtuelle", "video", "webinar", "recording", "enregistrement"], icon: VideoCamera },
  { words: ["fichier", "dossier", "stockage", "document", "file", "folder", "storage"], icon: FolderOpen },
  { words: ["catalogue", "catalog", "marketplace", "boutique", "vente", "marque blanche", "white label", "shop", "store"], icon: Storefront },
  { words: ["scorm", "module", "lecon", "lesson", "e-learning", "lms", "tutori"], icon: MonitorPlay },
  { words: ["chiffr", "encrypt", "mot de passe", "password", "acces", "access", "prive", "private", "sso", "2fa"], icon: Lock },
  { words: ["entreprise", "etablissement", "societe", "organisation", "organization", "company", "companies", "business", "agence", "agency"], icon: Buildings },
  { words: ["equipe", "team", "membre", "member", "collaborat", "client", "customer", "utilisateur", "user", "contact", "crm"], icon: UsersThree },
  { words: ["integration", "api", "webhook", "connect"], icon: Plugs },
  { words: ["donnee", "data", "base de donnees", "database", "import", "sync"], icon: Database },
  { words: ["chatbot", "assistant", "agent", "bot", "tuteur", "tutor", "copilot"], icon: Robot },
  { words: ["message", "chat", "support", "discussion", "conversation", "sms"], icon: ChatCircle },
  { words: ["logo", "couleur", "color", "colour", "charte", "brand", "personnalis", "custom", "theme"], icon: Palette },
  { words: ["mobile", "smartphone", "ios", "android", "app"], icon: DeviceMobile },
  { words: ["rapide", "instantan", "fast", "instant", "quick", "speed"], icon: Lightning },
  { words: ["langue", "multilingue", "traduction", "translat", "language", "international", "pays", "country", "global"], icon: Globe },
  { words: ["recherche", "search", "filtre", "filter", "trouve", "find"], icon: MagnifyingGlass },
  { words: ["heure", "minute", "delai", "duree", "hour", "time", "delay", "deadline"], icon: Clock },
];

/** Lower case, accents removed, apostrophes and dashes kept: the form keywords are written in. */
export function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’`]/g, "'")
    .toLowerCase();
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const matchers = new Map<string, (text: string) => boolean>();

function matcherFor(keyword: string): (text: string) => boolean {
  let m = matchers.get(keyword);
  if (m) return m;
  const k = normalizeText(keyword).trim();
  if (!/^[a-z0-9]/.test(k)) m = (text) => text.includes(k);
  else {
    const re = new RegExp(`(?:^|[^a-z0-9])${escape(k)}${k.length <= 3 ? "(?![a-z0-9])" : ""}`);
    m = (text) => re.test(text);
  }
  matchers.set(keyword, m);
  return m;
}

/** Every rule whose keywords appear in the text, in rule order. */
export function matchingRules<I>(text: string, rules: readonly KeywordRule<I>[]): KeywordRule<I>[] {
  const t = normalizeText(text);
  return rules.filter((r) => r.words.some((w) => matcherFor(w)(t)));
}

export type IconByKeywordOptions<I> = {
  /** The subjects to recognise, most specific first. Defaults to DEFAULT_KEYWORD_RULES. */
  rules?: readonly KeywordRule<I>[];
  /** The icon of a line no rule recognises. Defaults to Phosphor's SealCheck. */
  fallback?: I;
};

/**
 * The icons of a LIST of lines, chosen together. Each line first collects every rule it matches;
 * then the lines with the fewest candidates choose first, each taking a candidate no other line
 * has taken. A line left without a free candidate keeps its best one: a right icon twice is
 * better than a wrong one.
 */
export function iconsForList<I = Icon>(lines: readonly string[], options: IconByKeywordOptions<I> = {}): I[] {
  const rules = (options.rules ?? DEFAULT_KEYWORD_RULES) as readonly KeywordRule<I>[];
  const fallback = (options.fallback ?? SealCheck) as I;
  const candidates = lines.map((line) => {
    const found = matchingRules(line, rules).map((r) => r.icon);
    return found.length ? found : [fallback];
  });
  // Lines with fewer choices go first, or a line with a single candidate loses it to a versatile one.
  const order = candidates.map((c, i) => ({ i, n: c.length })).sort((a, b) => a.n - b.n || a.i - b.i);
  const result: I[] = new Array(lines.length);
  const taken = new Set<I>();
  for (const { i } of order) {
    const chosen = candidates[i].find((icon) => !taken.has(icon)) ?? candidates[i][0];
    result[i] = chosen;
    taken.add(chosen);
  }
  return result;
}

/** The icon of a single line, outside any list. */
export function iconForText<I = Icon>(text: string, options: IconByKeywordOptions<I> = {}): I {
  return iconsForList([text], options)[0];
}
