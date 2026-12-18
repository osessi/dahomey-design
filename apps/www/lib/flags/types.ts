/** Shapes of the files written by scripts/flags/build.mjs to public/flags/data. */

export type FlagFile = "rect" | "square" | "circle";
export type FlagSourceId = "flag-icons" | "circle-flags" | "commons" | "dahomey";

export type FlagSource = {
  id: FlagSourceId;
  name: string;
  url: string;
  version: string | null;
  license: string;
  copyright: string | null;
  /** Flags with at least one file from this source. */
  flags: number;
};

export type FlagGroup = { id: string; en: string; fr: string; count: number };
export type FlagRegion = FlagGroup & { continent: string };

export type FlagEntry = {
  id: string;
  kind: string;
  en: string;
  fr: string;
  alpha2?: string;
  alpha3?: string;
  numeric?: string;
  continent: string;
  region: string | null;
  parent?: string;
  /** The files the flag has, and where each comes from. */
  shapes: Partial<Record<FlagFile, FlagSourceId>>;
  commons?: { file: string; page: string; license: string; author: string | null };
  /** Width / height of the original drawing (Commons files). */
  ratio?: number;
  fit?: "slice" | "meet";
};

export type FlagIndex = {
  v: string;
  total: number;
  /** ISO 3166-1 countries and territories. */
  iso: number;
  sources: FlagSource[];
  kinds: FlagGroup[];
  continents: FlagGroup[];
  regions: FlagRegion[];
  flags: FlagEntry[];
};

export const FLAG_DATA_URL = "/flags/data";
export const flagSvgPath = (file: FlagFile, id: string) => `${FLAG_DATA_URL}/svg/${file}/${id}.svg`;

export const VALID_FLAG_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
