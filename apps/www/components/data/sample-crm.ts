/*
 * Demo data for the Données catalogue: a CRM with ten thousand contacts, generated from a
 * fixed seed so every visit shows the same people. Names, companies and e-mail domains are
 * made up (the domains end in .example, a reserved name).
 */
import type { DataColumn } from "@/registry/dahomey/ui/data/data-table";
import type { ImportField } from "@/registry/dahomey/ui/data/csv";
import type { FieldOption } from "@/registry/dahomey/ui/data/filters";

export type Contact = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  stage: string;
  amount: number | null;
  owner: string;
  city: string;
  lastContact: string | null;
  tags: string[];
  subscribed: boolean;
};

export const STAGES: FieldOption[] = [
  { value: "piste", label: "Piste", color: "var(--faint, #8c8f84)" },
  { value: "qualifie", label: "Qualifié", color: "var(--brand-2)" },
  { value: "proposition", label: "Proposition", color: "var(--brand-3)" },
  { value: "negociation", label: "Négociation", color: "var(--primary)" },
  { value: "gagne", label: "Gagné", color: "color-mix(in oklab, var(--brand-3) 55%, var(--foreground))" },
  { value: "perdu", label: "Perdu", color: "var(--destructive)" },
];

export const OWNERS: FieldOption[] = ["Afi Mensah", "Koffi Adjovi", "Nadia Houngbo", "Yao Kpodo", "Mariam Diallo", "Sêna Agossou"].map((n) => ({ value: n, label: n }));

export const TAGS: FieldOption[] = ["B2B", "Export", "Partenaire", "Prioritaire", "Recommandé", "Salon", "Grand compte"].map((t) => ({ value: t, label: t }));

export const CITIES = ["Cotonou", "Porto-Novo", "Abomey-Calavi", "Parakou", "Ouidah", "Bohicon", "Lomé", "Abidjan", "Dakar", "Accra", "Lagos", "Ouagadougou", "Niamey", "Douala"];

const FIRST = ["Afi", "Akossiwa", "Ama", "Awa", "Aïcha", "Bénédicte", "Chidi", "Codjo", "Dossou", "Éloïse", "Edem", "Fatou", "Fifamè", "Gildas", "Hounsa", "Ibrahim", "Ines", "Jérôme", "Kafui", "Kodjo", "Koffi", "Lionel", "Mawuli", "Mariam", "Moussa", "Nadège", "Nana", "Ousmane", "Pascaline", "Rachida", "Rodrigue", "Sêna", "Sèdjro", "Tatiana", "Ulrich", "Victoire", "Wilfried", "Yao", "Yasmine", "Zinsou"];
const LAST = ["Adjovi", "Agbodjan", "Agossou", "Ahouandjinou", "Akakpo", "Amoussou", "Assogba", "Bello", "Coulibaly", "Dah", "Diallo", "Dossa", "Fagla", "Gbaguidi", "Hounkpatin", "Houngbo", "Kakpo", "Kiki", "Kpodo", "Mensah", "Ndiaye", "Ogoun", "Quenum", "Sossou", "Tchibozo", "Traoré", "Yessoufou", "Zannou"];
const BRAND = ["Kora", "Sika", "Ayo", "Baobab", "Lagune", "Savane", "Akwa", "Djoli", "Nanan", "Zou", "Kpatcha", "Tamarin", "Wassa", "Fon", "Lokossa", "Iroko", "Néré", "Karité"];
const KIND = ["Studio", "Logistique", "Agro", "Conseil", "Énergie", "Textiles", "Santé", "Digital", "Immobilier", "Transport", "Imprimerie", "Batiment"];

/** mulberry32: a small seeded generator, so the demo is the same on every visit. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** `count` contacts, dated relative to `today`. */
export function makeContacts(count: number, today: Date, seed = 229): Contact[] {
  const r = rng(seed);
  const pick = <T,>(list: T[]) => list[Math.floor(r() * list.length)];
  const out: Contact[] = [];
  const stageWeights = [0.3, 0.22, 0.16, 0.12, 0.12, 0.08];
  for (let i = 0; i < count; i++) {
    const first = pick(FIRST);
    const last = pick(LAST);
    const company = `${pick(BRAND)} ${pick(KIND)}`;
    let x = r();
    let stage = STAGES[0].value;
    for (let s = 0; s < STAGES.length; s++) {
      if (x < stageWeights[s]) {
        stage = STAGES[s].value;
        break;
      }
      x -= stageWeights[s];
    }
    const daysAgo = Math.floor(r() * r() * 180);
    const contacted = r() > 0.06 ? dayKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysAgo)) : null;
    const amount = r() > 0.08 ? Math.round((50_000 + r() * r() * 24_000_000) / 5_000) * 5_000 : null;
    const tags = TAGS.filter(() => r() > 0.82).map((t) => t.value);
    out.push({
      id: `c${(i + 1).toString(36).padStart(4, "0")}`,
      name: `${first} ${last}`,
      company,
      email: `${slug(first)}.${slug(last)}@${slug(company)}.example`,
      phone: `+229 01 ${pad(Math.floor(r() * 100))} ${pad(Math.floor(r() * 100))} ${pad(Math.floor(r() * 100))} ${pad(Math.floor(r() * 100))}`,
      stage,
      amount,
      owner: pick(OWNERS).value,
      city: pick(CITIES),
      lastContact: contacted,
      tags,
      subscribed: r() > 0.55,
    });
  }
  return out;
}

const FCFA = (n: number) => `${n.toLocaleString("fr-FR")} F`;

export const CONTACT_COLUMNS: DataColumn<Contact>[] = [
  { id: "name", header: "Nom", pinned: true, width: 200, editable: true },
  { id: "company", header: "Entreprise", width: 170, editable: true },
  { id: "stage", header: "Étape", type: "select", options: STAGES, width: 140, editable: true },
  { id: "amount", header: "Montant", type: "number", align: "end", width: 136, editable: true, cell: ({ value }) => (typeof value === "number" ? FCFA(value) : null) },
  { id: "owner", header: "Responsable", type: "select", options: OWNERS, width: 150 },
  { id: "city", header: "Ville", width: 130, editable: true },
  { id: "lastContact", header: "Dernier contact", type: "date", width: 150 },
  { id: "tags", header: "Étiquettes", type: "multi", options: TAGS, width: 190, sortable: false },
  { id: "email", header: "E-mail", width: 260, hidden: true },
  { id: "subscribed", header: "Lettre", type: "boolean", width: 90 },
];

export const formatFcfa = FCFA;

/** Fields of the demo import, with the aliases a French export would use. */
export const IMPORT_FIELDS: ImportField[] = [
  { id: "name", label: "Nom", required: true, aliases: ["contact", "nom complet", "full name"] },
  { id: "email", label: "E-mail", type: "email", required: true, aliases: ["courriel", "mail", "adresse e-mail"] },
  { id: "company", label: "Entreprise", aliases: ["société", "societe", "organisation", "company"] },
  { id: "phone", label: "Téléphone", type: "phone", aliases: ["tel", "téléphone portable", "mobile"] },
  { id: "city", label: "Ville", aliases: ["localité", "city"] },
  { id: "amount", label: "Montant", type: "number", aliases: ["valeur", "montant fcfa", "amount"] },
  { id: "stage", label: "Étape", type: "select", options: STAGES.map((s) => s.label), aliases: ["statut", "stage", "phase"] },
];

/** A sample export: French headers, semicolons, a few rows with mistakes to catch. */
export function sampleCsv(): string {
  const r = rng(7);
  const pick = <T,>(list: T[]) => list[Math.floor(r() * list.length)];
  const lines = ["Nom complet;Courriel;Société;Téléphone;Ville;Montant FCFA;Statut;Notes"];
  for (let i = 0; i < 48; i++) {
    const first = pick(FIRST);
    const last = pick(LAST);
    const company = `${pick(BRAND)} ${pick(KIND)}`;
    let email = `${slug(first)}.${slug(last)}@${slug(company)}.example`;
    let amount = `${(Math.round(r() * 900) * 10_000).toLocaleString("fr-FR")}`;
    let stage = pick(STAGES).label;
    let name = `${first} ${last}`;
    if (i === 6) email = email.replace("@", " at ");
    if (i === 13) amount = "à voir";
    if (i === 21) stage = "En attente";
    if (i === 30) name = "";
    if (i === 37) email = "";
    lines.push([name, email, company, `+229 01 ${pad(Math.floor(r() * 100))} ${pad(Math.floor(r() * 100))} ${pad(Math.floor(r() * 100))} ${pad(Math.floor(r() * 100))}`, pick(CITIES), amount, stage, i % 9 === 0 ? '"Rappeler ; après le salon"' : ""].join(";"));
  }
  return lines.join("\n");
}
