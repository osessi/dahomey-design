/*
 * TimezonePicker: a searchable list of IANA time zones, grouped by region, with each zone's
 * current offset and local time; the visitor's own zone comes first. Search by city, country,
 * zone name or offset (`+1`, `UTC-5`, `GMT+5:30`). `variant="clocks"` shows a strip of world
 * clocks instead: the time in several zones, updated every minute, with day or night in words.
 */
"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { cn } from "@/lib/utils";
import { type CalendarLocale, formatOffset, inZone, zoneOffset } from "./calendar-core";
import { fmt, zoneCity } from "./calendar-i18n";
import { FIELD, Icons, useBrowserZone, useControllableState } from "./calendar-ui";

type Common = {
  /** `fr` (default, 24-hour clock) or `en` (12-hour clock). */
  locale?: CalendarLocale;
  /** 12 or 24-hour clock for the times shown. Default: the locale's. */
  hourCycle?: 12 | 24;
  className?: string;
  "aria-label"?: string;
};

export type TimezonePickerFieldProps = Common & {
  variant?: "picker";
  /** Controlled IANA zone. */
  value?: string;
  /** Initial zone when uncontrolled. Default: the visitor's own. */
  defaultValue?: string;
  onChange?: (zone: string) => void;
  /** Limit the list to these zones. Default: every zone the browser knows. */
  zones?: string[];
  placeholder?: string;
  /** Form field name: the zone id is posted. */
  name?: string;
  disabled?: boolean;
  id?: string;
  "aria-labelledby"?: string;
};

export type TimezonePickerClocksProps = Common & {
  variant: "clocks";
  /** The zones to show, in order. */
  zones: string[];
  /** Names to show instead of the city: `{ "Africa/Porto-Novo": "Cotonou" }`. */
  labels?: Record<string, string>;
  /** The zone the others are compared to. Default: the visitor's own. */
  referenceZone?: string;
};

export type TimezonePickerProps = TimezonePickerFieldProps | TimezonePickerClocksProps;

const TEXT = {
  fr: {
    zone: "Fuseau horaire",
    choose: "Choisir un fuseau horaire",
    search: "Ville, pays ou décalage",
    yours: "Votre fuseau",
    results: (n: number) => (n === 0 ? "Aucun fuseau" : n === 1 ? "1 fuseau" : `${n} fuseaux`),
    none: "Aucun fuseau ne correspond.",
    clocks: "Horloges du monde",
    day: "Jour",
    night: "Nuit",
    today: "aujourd'hui",
    tomorrow: "demain",
    yesterday: "hier",
    same: "même heure",
    ahead: (d: string) => `${d} d'avance`,
    behind: (d: string) => `${d} de retard`,
    regions: {
      Africa: "Afrique",
      America: "Amériques",
      Asia: "Asie",
      Europe: "Europe",
      Australia: "Australie",
      Pacific: "Pacifique",
      Atlantic: "Atlantique",
      Indian: "Océan Indien",
      Antarctica: "Antarctique",
      Arctic: "Arctique",
      Other: "Autres",
    } as Record<string, string>,
  },
  en: {
    zone: "Time zone",
    choose: "Pick a time zone",
    search: "City, country or offset",
    yours: "Your time zone",
    results: (n: number) => (n === 0 ? "No time zones" : n === 1 ? "1 time zone" : `${n} time zones`),
    none: "No time zone matches.",
    clocks: "World clocks",
    day: "Day",
    night: "Night",
    today: "today",
    tomorrow: "tomorrow",
    yesterday: "yesterday",
    same: "same time",
    ahead: (d: string) => `${d} ahead`,
    behind: (d: string) => `${d} behind`,
    regions: {
      Africa: "Africa",
      America: "Americas",
      Asia: "Asia",
      Europe: "Europe",
      Australia: "Australia",
      Pacific: "Pacific",
      Atlantic: "Atlantic",
      Indian: "Indian Ocean",
      Antarctica: "Antarctica",
      Arctic: "Arctic",
      Other: "Other",
    } as Record<string, string>,
  },
} as const;

const REGION_ORDER = ["Africa", "America", "Asia", "Europe", "Australia", "Pacific", "Atlantic", "Indian", "Antarctica", "Arctic", "Other"];

/* ------------------------------------------------------------------ data */

/*
 * Zone → country (ISO 3166 code), from the tz database's zone.tab, grouped by region:
 * "City CC" pairs. It also serves as the zone list when the browser cannot give one.
 */
const ZONE_TAB: Record<string, string> = {
  Africa: "Abidjan CI,Accra GH,Addis_Ababa ET,Algiers DZ,Asmara ER,Bamako ML,Bangui CF,Banjul GM,Bissau GW,Blantyre MW,Brazzaville CG,Bujumbura BI,Cairo EG,Casablanca MA,Ceuta ES,Conakry GN,Dakar SN,Dar_es_Salaam TZ,Djibouti DJ,Douala CM,El_Aaiun EH,Freetown SL,Gaborone BW,Harare ZW,Johannesburg ZA,Juba SS,Kampala UG,Khartoum SD,Kigali RW,Kinshasa CD,Lagos NG,Libreville GA,Lome TG,Luanda AO,Lubumbashi CD,Lusaka ZM,Malabo GQ,Maputo MZ,Maseru LS,Mbabane SZ,Mogadishu SO,Monrovia LR,Nairobi KE,Ndjamena TD,Niamey NE,Nouakchott MR,Ouagadougou BF,Porto-Novo BJ,Sao_Tome ST,Tripoli LY,Tunis TN,Windhoek NA",
  America: "Adak US,Anchorage US,Anguilla AI,Antigua AG,Araguaina BR,Argentina/Buenos_Aires AR,Argentina/Catamarca AR,Argentina/Cordoba AR,Argentina/Jujuy AR,Argentina/La_Rioja AR,Argentina/Mendoza AR,Argentina/Rio_Gallegos AR,Argentina/Salta AR,Argentina/San_Juan AR,Argentina/San_Luis AR,Argentina/Tucuman AR,Argentina/Ushuaia AR,Aruba AW,Asuncion PY,Atikokan CA,Bahia BR,Bahia_Banderas MX,Barbados BB,Belem BR,Belize BZ,Blanc-Sablon CA,Boa_Vista BR,Bogota CO,Boise US,Cambridge_Bay CA,Campo_Grande BR,Cancun MX,Caracas VE,Cayenne GF,Cayman KY,Chicago US,Chihuahua MX,Ciudad_Juarez MX,Costa_Rica CR,Coyhaique CL,Creston CA,Cuiaba BR,Curacao CW,Danmarkshavn GL,Dawson CA,Dawson_Creek CA,Denver US,Detroit US,Dominica DM,Edmonton CA,Eirunepe BR,El_Salvador SV,Fort_Nelson CA,Fortaleza BR,Glace_Bay CA,Goose_Bay CA,Grand_Turk TC,Grenada GD,Guadeloupe GP,Guatemala GT,Guayaquil EC,Guyana GY,Halifax CA,Havana CU,Hermosillo MX,Indiana/Indianapolis US,Indiana/Knox US,Indiana/Marengo US,Indiana/Petersburg US,Indiana/Tell_City US,Indiana/Vevay US,Indiana/Vincennes US,Indiana/Winamac US,Inuvik CA,Iqaluit CA,Jamaica JM,Juneau US,Kentucky/Louisville US,Kentucky/Monticello US,Kralendijk BQ,La_Paz BO,Lima PE,Los_Angeles US,Lower_Princes SX,Maceio BR,Managua NI,Manaus BR,Marigot MF,Martinique MQ,Matamoros MX,Mazatlan MX,Menominee US,Merida MX,Metlakatla US,Mexico_City MX,Miquelon PM,Moncton CA,Monterrey MX,Montevideo UY,Montserrat MS,Nassau BS,New_York US,Nome US,Noronha BR,North_Dakota/Beulah US,North_Dakota/Center US,North_Dakota/New_Salem US,Nuuk GL,Ojinaga MX,Panama PA,Paramaribo SR,Phoenix US,Port-au-Prince HT,Port_of_Spain TT,Porto_Velho BR,Puerto_Rico PR,Punta_Arenas CL,Rankin_Inlet CA,Recife BR,Regina CA,Resolute CA,Rio_Branco BR,Santarem BR,Santiago CL,Santo_Domingo DO,Sao_Paulo BR,Scoresbysund GL,Sitka US,St_Barthelemy BL,St_Johns CA,St_Kitts KN,St_Lucia LC,St_Thomas VI,St_Vincent VC,Swift_Current CA,Tegucigalpa HN,Thule GL,Tijuana MX,Toronto CA,Tortola VG,Vancouver CA,Whitehorse CA,Winnipeg CA,Yakutat US",
  Antarctica: "Casey AQ,Davis AQ,DumontDUrville AQ,Macquarie AU,Mawson AQ,McMurdo AQ,Palmer AQ,Rothera AQ,Syowa AQ,Troll AQ,Vostok AQ",
  Arctic: "Longyearbyen SJ",
  Asia: "Aden YE,Almaty KZ,Amman JO,Anadyr RU,Aqtau KZ,Aqtobe KZ,Ashgabat TM,Atyrau KZ,Baghdad IQ,Bahrain BH,Baku AZ,Bangkok TH,Barnaul RU,Beirut LB,Bishkek KG,Brunei BN,Chita RU,Colombo LK,Damascus SY,Dhaka BD,Dili TL,Dubai AE,Dushanbe TJ,Famagusta CY,Gaza PS,Hebron PS,Ho_Chi_Minh VN,Hong_Kong HK,Hovd MN,Irkutsk RU,Jakarta ID,Jayapura ID,Jerusalem IL,Kabul AF,Kamchatka RU,Karachi PK,Kathmandu NP,Khandyga RU,Kolkata IN,Krasnoyarsk RU,Kuala_Lumpur MY,Kuching MY,Kuwait KW,Macau MO,Magadan RU,Makassar ID,Manila PH,Muscat OM,Nicosia CY,Novokuznetsk RU,Novosibirsk RU,Omsk RU,Oral KZ,Phnom_Penh KH,Pontianak ID,Pyongyang KP,Qatar QA,Qostanay KZ,Qyzylorda KZ,Riyadh SA,Sakhalin RU,Samarkand UZ,Seoul KR,Shanghai CN,Singapore SG,Srednekolymsk RU,Taipei TW,Tashkent UZ,Tbilisi GE,Tehran IR,Thimphu BT,Tokyo JP,Tomsk RU,Ulaanbaatar MN,Urumqi CN,Ust-Nera RU,Vientiane LA,Vladivostok RU,Yakutsk RU,Yangon MM,Yekaterinburg RU,Yerevan AM",
  Atlantic: "Azores PT,Bermuda BM,Canary ES,Cape_Verde CV,Faroe FO,Madeira PT,Reykjavik IS,South_Georgia GS,St_Helena SH,Stanley FK",
  Australia: "Adelaide AU,Brisbane AU,Broken_Hill AU,Darwin AU,Eucla AU,Hobart AU,Lindeman AU,Lord_Howe AU,Melbourne AU,Perth AU,Sydney AU",
  Europe: "Amsterdam NL,Andorra AD,Astrakhan RU,Athens GR,Belgrade RS,Berlin DE,Bratislava SK,Brussels BE,Bucharest RO,Budapest HU,Busingen DE,Chisinau MD,Copenhagen DK,Dublin IE,Gibraltar GI,Guernsey GG,Helsinki FI,Isle_of_Man IM,Istanbul TR,Jersey JE,Kaliningrad RU,Kirov RU,Kyiv UA,Lisbon PT,Ljubljana SI,London GB,Luxembourg LU,Madrid ES,Malta MT,Mariehamn AX,Minsk BY,Monaco MC,Moscow RU,Oslo NO,Paris FR,Podgorica ME,Prague CZ,Riga LV,Rome IT,Samara RU,San_Marino SM,Sarajevo BA,Saratov RU,Simferopol UA,Skopje MK,Sofia BG,Stockholm SE,Tallinn EE,Tirane AL,Ulyanovsk RU,Vaduz LI,Vatican VA,Vienna AT,Vilnius LT,Volgograd RU,Warsaw PL,Zagreb HR,Zurich CH",
  Indian: "Antananarivo MG,Chagos IO,Christmas CX,Cocos CC,Comoro KM,Kerguelen TF,Mahe SC,Maldives MV,Mauritius MU,Mayotte YT,Reunion RE",
  Pacific: "Apia WS,Auckland NZ,Bougainville PG,Chatham NZ,Chuuk FM,Easter CL,Efate VU,Fakaofo TK,Fiji FJ,Funafuti TV,Galapagos EC,Gambier PF,Guadalcanal SB,Guam GU,Honolulu US,Kanton KI,Kiritimati KI,Kosrae FM,Kwajalein MH,Majuro MH,Marquesas PF,Midway UM,Nauru NR,Niue NU,Norfolk NF,Noumea NC,Pago_Pago AS,Palau PW,Pitcairn PN,Pohnpei FM,Port_Moresby PG,Rarotonga CK,Saipan MP,Tahiti PF,Tarawa KI,Tongatapu TO,Wake UM,Wallis WF",
};

/** Old names some browsers still return, and the current name of each (tz `backward` links). */
const RENAMED: Record<string, string> = {
  "Africa/Asmera": "Africa/Asmara",
  "America/Buenos_Aires": "America/Argentina/Buenos_Aires",
  "America/Catamarca": "America/Argentina/Catamarca",
  "America/Coral_Harbour": "America/Atikokan",
  "America/Cordoba": "America/Argentina/Cordoba",
  "America/Godthab": "America/Nuuk",
  "America/Indianapolis": "America/Indiana/Indianapolis",
  "America/Jujuy": "America/Argentina/Jujuy",
  "America/Louisville": "America/Kentucky/Louisville",
  "America/Mendoza": "America/Argentina/Mendoza",
  "Asia/Calcutta": "Asia/Kolkata",
  "Asia/Katmandu": "Asia/Kathmandu",
  "Asia/Rangoon": "Asia/Yangon",
  "Asia/Saigon": "Asia/Ho_Chi_Minh",
  "Atlantic/Faeroe": "Atlantic/Faroe",
  "Europe/Kiev": "Europe/Kyiv",
  "Pacific/Enderbury": "Pacific/Kanton",
  "Pacific/Ponape": "Pacific/Pohnpei",
  "Pacific/Truk": "Pacific/Chuuk",
};

/** Large cities searched under the zone they keep time with. */
const CITY_ALIASES: Record<string, string> = {
  "Africa/Porto-Novo": "Cotonou Abomey-Calavi Parakou",
  "Africa/Lagos": "Abuja Ibadan",
  "Africa/Douala": "Yaounde",
  "Africa/Johannesburg": "Pretoria Cape Town Le Cap",
  "America/New_York": "Washington Boston Miami",
  "America/Los_Angeles": "San Francisco Seattle",
  "America/Toronto": "Ottawa",
  "America/Sao_Paulo": "Rio de Janeiro Brasilia",
  "Asia/Kolkata": "Mumbai Bombay Delhi Bangalore",
  "Asia/Shanghai": "Beijing Pekin",
  "Australia/Sydney": "Canberra",
  "Europe/Zurich": "Geneve Geneva Berne",
};

let countries: Map<string, string> | null = null;
function countryMap(): Map<string, string> {
  if (countries) return countries;
  countries = new Map();
  for (const [region, list] of Object.entries(ZONE_TAB))
    for (const pair of list.split(",")) {
      const [city, cc] = pair.split(" ");
      countries.set(`${region}/${city}`, cc);
    }
  return countries;
}

/** The current name of a zone (`Asia/Calcutta` → `Asia/Kolkata`). */
export function canonicalZone(zone: string): string {
  return RENAMED[zone] ?? zone;
}

/** The ISO country code of a zone, when it belongs to one. */
export function zoneCountry(zone: string): string | undefined {
  return countryMap().get(canonicalZone(zone));
}

/** Every IANA zone: the browser's list when it has one, the tz database's otherwise. */
export function allTimeZones(): string[] {
  let list: string[] = [];
  try {
    const intl = Intl as unknown as { supportedValuesOf?: (key: string) => string[] };
    list = intl.supportedValuesOf?.("timeZone") ?? [];
  } catch {
    list = [];
  }
  if (!list.length) list = [...countryMap().keys()];
  const out = new Set(list.map(canonicalZone));
  out.add("UTC");
  return [...out];
}

/* ------------------------------------------------------------------ clock */

/* One clock per page that ticks on each new minute. */
const minute = { now: null as Date | null, listeners: new Set<() => void>(), timer: 0 as ReturnType<typeof setTimeout> | 0 };
function schedule() {
  const wait = 60_000 - (Date.now() % 60_000) + 50;
  minute.timer = setTimeout(() => {
    minute.now = new Date();
    minute.listeners.forEach((l) => l());
    schedule();
  }, wait);
}
function subscribeMinute(listener: () => void) {
  minute.listeners.add(listener);
  if (!minute.now || Math.floor(minute.now.getTime() / 60_000) !== Math.floor(Date.now() / 60_000)) minute.now = new Date();
  if (!minute.timer) schedule();
  return () => {
    minute.listeners.delete(listener);
    if (!minute.listeners.size && minute.timer) {
      clearTimeout(minute.timer);
      minute.timer = 0;
    }
  };
}
const minuteSnapshot = () => minute.now ?? (minute.now = new Date());

/** The current time, refreshed on each new minute. Null on the server and during hydration. */
export function useMinuteClock(): Date | null {
  return React.useSyncExternalStore(subscribeMinute, minuteSnapshot, () => null);
}

/* ------------------------------------------------------------------ index */

export type ZoneInfo = {
  id: string;
  city: string;
  /** Country name in the locale, when the zone belongs to one. */
  country?: string;
  region: string;
  /** Minutes from UTC, now. */
  offset: number;
  /** `GMT+1`. */
  offsetLabel: string;
  /** Local time, now. */
  time: string;
  /** `heure d'Afrique de l'Ouest`, `Central European Time`. */
  longName: string;
  /** What search reads, lowercase without accents. */
  haystack: string;
};

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, " ")
    .toLowerCase();

const displayNames = new Map<string, Intl.DisplayNames | null>();
function countryName(code: string | undefined, locale: CalendarLocale): string | undefined {
  if (!code) return undefined;
  if (!displayNames.has(locale)) {
    try {
      displayNames.set(locale, new Intl.DisplayNames([locale === "fr" ? "fr-FR" : "en-US"], { type: "region" }));
    } catch {
      displayNames.set(locale, null);
    }
  }
  try {
    return displayNames.get(locale)?.of(code) ?? code;
  } catch {
    return code;
  }
}

function timeText(date: Date, locale: CalendarLocale, zone: string, cycle: 12 | 24): string {
  return fmt(date, locale, zone, { hour: cycle === 24 ? "2-digit" : "numeric", minute: "2-digit", hourCycle: cycle === 24 ? "h23" : "h12" });
}

/** What the list shows and searches for one zone at an instant. Null for a zone the browser rejects. */
export function zoneInfo(id: string, now: Date, locale: CalendarLocale, cycle: 12 | 24 = locale === "fr" ? 24 : 12): ZoneInfo | null {
  try {
    const offset = zoneOffset(now, id);
    const slash = id.indexOf("/");
    const prefix = slash > 0 ? id.slice(0, slash) : "Other";
    const region = REGION_ORDER.includes(prefix) && prefix !== "Other" ? prefix : "Other";
    const city = id === "UTC" ? "UTC" : zoneCity(id);
    const country = countryName(zoneCountry(id), locale);
    const longName =
      formatterParts(now, locale, id).find((p) => p.type === "timeZoneName")?.value ?? "";
    const offsetLabel = formatOffset(offset);
    const haystack = fold([city, CITY_ALIASES[id] ?? "", country, longName, id.replace(/[/_]/g, " "), TEXT[locale].regions[region], offsetLabel, offsetLabel.replace("GMT", "UTC")].join(" "));
    return { id, city, country, region, offset, offsetLabel, time: timeText(now, locale, id, cycle), longName, haystack };
  } catch {
    return null;
  }
}

function formatterParts(now: Date, locale: CalendarLocale, zone: string) {
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", { timeZone: zone, timeZoneName: "longGeneric" }).formatToParts(now);
}

/** Reads `+1`, `-4:30`, `UTC+5:30`, `GMT−3` as an offset in minutes; null otherwise. */
export function parseOffsetQuery(query: string): number | null {
  const m = /^(?:gmt|utc)?\s*([+\-\u2212])\s*(\d{1,2})(?:[:h.]?(\d{2}))?$/i.exec(query.trim());
  if (!m) return /^(?:gmt|utc)$/i.test(query.trim()) ? 0 : null;
  const minutes = Number(m[2]) * 60 + Number(m[3] ?? 0);
  if (minutes > 14 * 60) return null;
  return m[1] === "+" ? minutes : -minutes;
}

/** Zones matching a query: by offset when it reads as one, else every word must appear. */
export function searchZones(list: ZoneInfo[], query: string): ZoneInfo[] {
  const q = query.trim();
  if (!q) return list;
  const offset = parseOffsetQuery(q);
  if (offset !== null) return list.filter((z) => z.offset === offset);
  const words = fold(q).split(/\s+/).filter(Boolean);
  return list.filter((z) => words.every((w) => z.haystack.includes(w)));
}

/* ------------------------------------------------------------- component */

export function TimezonePicker(props: TimezonePickerProps) {
  if (props.variant === "clocks") return <WorldClocks {...props} />;
  return <ZoneField {...props} />;
}

function ZoneField({
  value,
  defaultValue,
  onChange,
  zones,
  placeholder,
  name,
  disabled,
  id,
  locale = "fr",
  hourCycle,
  className,
  ...rest
}: TimezonePickerFieldProps) {
  const tx = TEXT[locale];
  const cycle = hourCycle ?? (locale === "fr" ? 24 : 12);
  const browser = useBrowserZone();
  const now = useMinuteClock();
  const [picked, setPicked] = useControllableState<string | undefined>(value, defaultValue, onChange as ((z: string | undefined) => void) | undefined);
  const zone = picked ?? browser;
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const uid = React.useId();
  const listId = `${uid}-list`;
  const triggerId = id ?? `${uid}-trigger`;

  const index = React.useMemo(() => {
    if (!now || !open) return [];
    const ids = new Set((zones ?? allTimeZones()).map(canonicalZone));
    const mine = browser ? canonicalZone(browser) : undefined;
    if (mine) ids.add(mine);
    return [...ids].map((z) => zoneInfo(z, now, locale, cycle)).filter((z): z is ZoneInfo => Boolean(z));
  }, [now, open, zones, browser, locale, cycle]);

  const results = React.useMemo(() => searchZones(index, query), [index, query]);

  // The visitor's zone first, then regions, cities in alphabetical order.
  const groups = React.useMemo(() => {
    const mine = browser ? canonicalZone(browser) : undefined;
    const out: { key: string; label: string; items: ZoneInfo[] }[] = [];
    const own = results.filter((z) => z.id === mine);
    if (own.length) out.push({ key: "yours", label: tx.yours, items: own });
    const collator = new Intl.Collator(locale);
    for (const region of REGION_ORDER) {
      const items = results.filter((z) => z.region === region && z.id !== mine).sort((a, b) => collator.compare(a.city, b.city));
      if (items.length) out.push({ key: region, label: tx.regions[region], items });
    }
    return out;
  }, [results, browser, locale, tx]);

  const flat = React.useMemo(() => groups.flatMap((g) => g.items), [groups]);
  const activeId = active && flat.some((z) => z.id === active) ? active : (flat[0]?.id ?? null);
  const optionId = (z: string) => `${uid}-opt-${z.replace(/[^a-zA-Z0-9-]/g, "_")}`;

  React.useEffect(() => {
    if (!open || !activeId) return;
    document.getElementById(optionId(activeId))?.scrollIntoView?.({ block: "nearest" });
    // optionId only depends on uid.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeId]);

  const choose = (z: string) => {
    setPicked(z);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const i = activeId ? flat.findIndex((z) => z.id === activeId) : -1;
    const go = (n: number) => {
      e.preventDefault();
      if (!flat.length) return;
      setActive(flat[Math.max(0, Math.min(flat.length - 1, n))].id);
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "PageDown") go(i + 10);
    else if (e.key === "PageUp") go(i - 10);
    else if (e.key === "Enter") {
      e.preventDefault();
      if (activeId) choose(activeId);
    }
  };

  const current = zone && now ? zoneInfo(canonicalZone(zone), now, locale, cycle) : null;
  const labelledBy = rest["aria-labelledby"];

  return (
    <div className={cn("relative inline-flex w-full max-w-80", className)}>
      <Popover.Root
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (o) {
            setQuery("");
            setActive(zone ? canonicalZone(zone) : null);
          }
        }}
      >
        <Popover.Trigger
          id={triggerId}
          disabled={disabled}
          aria-label={labelledBy ? undefined : `${rest["aria-label"] ?? tx.zone} : ${current ? `${current.city}, ${current.offsetLabel}` : tx.choose}`}
          aria-labelledby={labelledBy ? `${labelledBy} ${triggerId}` : undefined}
          className={cn(FIELD, "flex h-10 cursor-pointer items-center gap-2 px-3 text-left", !current && "text-muted-foreground")}
        >
          {Icons.globe("text-muted-foreground")}
          <span className="min-w-0 flex-1 truncate">
            {current ? (
              <>
                {current.city}
                {current.country && current.country !== current.city && <span className="text-muted-foreground">, {current.country}</span>}
              </>
            ) : (
              (placeholder ?? tx.choose)
            )}
          </span>
          {current && <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">{current.offsetLabel}</span>}
          {Icons.down("text-muted-foreground")}
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Positioner side="bottom" align="start" sideOffset={6} collisionPadding={8} className="z-50">
            <Popover.Popup
              initialFocus={inputRef}
              aria-label={tx.choose}
              className={cn(
                "flex w-[min(24rem,calc(100vw-1rem))] origin-(--transform-origin) flex-col overflow-hidden rounded-xl bg-popover text-popover-foreground ring-1 ring-border outline-none",
                "transition-[opacity,scale] duration-150 data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none",
              )}
            >
              <div className="flex items-center gap-2 px-3 shadow-[inset_0_-1px_0_var(--border)]">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true" className="size-4 shrink-0 text-muted-foreground">
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m20 20-4.2-4.2" />
                </svg>
                <input
                  ref={inputRef}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={activeId ? optionId(activeId) : undefined}
                  aria-label={tx.search}
                  placeholder={tx.search}
                  value={query}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActive(null);
                  }}
                  onKeyDown={onKeyDown}
                  className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </div>
              <div role="status" className="sr-only">
                {query ? tx.results(flat.length) : ""}
              </div>
              <div ref={listRef} id={listId} role="listbox" aria-label={tx.zone} className="max-h-[min(22rem,var(--available-height))] overflow-y-auto overscroll-contain p-1">
                {flat.length === 0 && <p className="px-3 py-6 text-center text-[13px] text-muted-foreground">{tx.none}</p>}
                {groups.map((g) => (
                  <div key={g.key} role="group" aria-labelledby={`${uid}-g-${g.key}`} className="pb-1">
                    <div id={`${uid}-g-${g.key}`} role="presentation" className="sticky top-0 z-10 bg-popover px-2.5 pt-2 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                      {g.label}
                    </div>
                    {g.items.map((z) => {
                      const selected = zone ? canonicalZone(zone) === z.id : false;
                      const isActive = z.id === activeId;
                      return (
                        <div
                          key={z.id}
                          id={optionId(z.id)}
                          role="option"
                          aria-selected={selected}
                          data-active={isActive || undefined}
                          onPointerMove={() => !isActive && setActive(z.id)}
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => choose(z.id)}
                          className={cn(
                            "grid cursor-pointer grid-cols-[1fr_auto] items-center gap-x-3 rounded-md px-2.5 py-1.5 select-none",
                            isActive && "bg-accent",
                          )}
                        >
                          <span className="min-w-0">
                            <span className={cn("block truncate text-[13px]", selected && "font-semibold")}>
                              {z.city}
                              {z.country && z.country !== z.city && <span className="font-normal text-muted-foreground">, {z.country}</span>}
                            </span>
                            <span className="block truncate text-[11px] text-muted-foreground">{z.longName || z.id}</span>
                          </span>
                          <span className="text-right">
                            <span className="block text-[13px] font-medium tabular-nums">{z.time}</span>
                            <span className="block font-mono text-[10.5px] text-muted-foreground tabular-nums">{z.offsetLabel}</span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
      {name && <input type="hidden" name={name} value={zone ?? ""} />}
    </div>
  );
}

/* ------------------------------------------------------------- clocks */

const DAY_START = 6;
const NIGHT_START = 19;

function gap(minutes: number, locale: CalendarLocale): string {
  const h = Math.floor(Math.abs(minutes) / 60);
  const m = Math.abs(minutes) % 60;
  if (locale === "fr") return m ? `${h} h ${String(m).padStart(2, "0")}` : `${h} h`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

function WorldClocks({ zones, labels, referenceZone, locale = "fr", hourCycle, className, ...rest }: TimezonePickerClocksProps) {
  const tx = TEXT[locale];
  const cycle = hourCycle ?? (locale === "fr" ? 24 : 12);
  const browser = useBrowserZone();
  const now = useMinuteClock();
  const ref = referenceZone ?? browser;

  if (!now || !ref) return <div aria-busy="true" className={cn("h-[104px] rounded-xl bg-surface-1", className)} />;

  const refDay = inZone(now, ref);
  const refKey = refDay.getFullYear() * 10_000 + refDay.getMonth() * 100 + refDay.getDate();
  const refOffset = zoneOffset(now, ref);

  return (
    <ul aria-label={rest["aria-label"] ?? tx.clocks} className={cn("flex snap-x gap-2 overflow-x-auto overscroll-x-contain pb-1", className)}>
      {zones.map((z) => {
        let d: Date;
        try {
          d = inZone(now, z);
        } catch {
          return null;
        }
        const city = labels?.[z] ?? (z === "UTC" ? "UTC" : zoneCity(canonicalZone(z)));
        const hour = d.getHours();
        const isDay = hour >= DAY_START && hour < NIGHT_START;
        const key = d.getFullYear() * 10_000 + d.getMonth() * 100 + d.getDate();
        const rel = key > refKey ? tx.tomorrow : key < refKey ? tx.yesterday : tx.today;
        const diff = zoneOffset(now, z) - refOffset;
        const diffText = diff === 0 ? tx.same : diff > 0 ? tx.ahead(gap(diff, locale)) : tx.behind(gap(diff, locale));
        const time = timeText(now, locale, z, cycle);
        const [clock, period] = cycle === 12 ? [time.replace(/\s?[AP]M$/i, ""), /PM$/i.test(time) ? "PM" : "AM"] : [time, ""];
        const weekday = fmt(now, locale, z, { weekday: "short" });
        return (
          <li
            key={z}
            aria-label={`${city} : ${time}, ${(isDay ? tx.day : tx.night).toLowerCase()}, ${rel}, ${diffText}`}
            className="grid min-w-[9.5rem] flex-1 snap-start gap-1 rounded-xl bg-surface-1 p-3.5"
          >
            <span aria-hidden="true" className="flex items-center justify-between gap-2 text-[12px] font-medium">
              <span className="truncate">{city}</span>
              <span className={cn("inline-flex items-center gap-1 text-[11px]", isDay ? "text-foreground" : "text-muted-foreground")}>
                {isDay ? <SunIcon /> : <MoonIcon />}
                {isDay ? tx.day : tx.night}
              </span>
            </span>
            <span aria-hidden="true" className="flex items-baseline gap-1">
              <span className="text-[26px] leading-none font-semibold tracking-tight tabular-nums">{clock}</span>
              {period && <span className="text-[12px] font-medium text-muted-foreground">{period}</span>}
            </span>
            <span aria-hidden="true" className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span className="first-letter:uppercase">{rel === tx.today ? weekday.replace(".", "") : rel}</span>
              <span className="tabular-nums">{diff === 0 ? formatOffset(zoneOffset(now, z)) : `${diff > 0 ? "+" : "−"}${gap(diff, locale)}`}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" aria-hidden="true" className="size-3.5">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3.5">
      <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />
    </svg>
  );
}
