import { LOGO_DATA_URL, type LogoIndex } from "./types";

/** Client loader of the logo index (once per visit, fresh after a deploy). */
let index: Promise<LogoIndex> | null = null;

export function loadLogoIndex(version?: string): Promise<LogoIndex> {
  index ??= fetch(`${LOGO_DATA_URL}/index.json${version ? `?v=${version}` : ""}`)
    .then((r) => {
      if (!r.ok) throw new Error(`logos: ${r.status}`);
      return r.json() as Promise<LogoIndex>;
    })
    .catch((error) => {
      index = null;
      throw error;
    });
  return index;
}

/** Text of one cleaned file. */
export async function fetchLogoSvg(file: string): Promise<string> {
  if (!/^[a-z0-9-]+$/.test(file)) throw new Error("bad file name");
  const response = await fetch(`${LOGO_DATA_URL}/svg/${file}.svg`);
  if (!response.ok) throw new Error(`${file}: ${response.status}`);
  return response.text();
}
