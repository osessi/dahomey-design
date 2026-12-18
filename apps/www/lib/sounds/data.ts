import { SOUND_DATA_URL, type SoundIndex } from "./types";

/** Client loader of the sound index (once per visit, fresh after a deploy). */
let index: Promise<SoundIndex> | null = null;

export function loadSoundIndex(version?: string): Promise<SoundIndex> {
  index ??= fetch(`${SOUND_DATA_URL}/index.json${version ? `?v=${version}` : ""}`)
    .then((r) => {
      if (!r.ok) throw new Error(`sounds: ${r.status}`);
      return r.json() as Promise<SoundIndex>;
    })
    .catch((error) => {
      index = null;
      throw error;
    });
  return index;
}
