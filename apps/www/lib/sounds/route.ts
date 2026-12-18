import { soundRegistryItem } from "./export";
import { findSound, readSoundIndex, readSoundMp3 } from "./server";

/** Strict item names: `sound-<slug>.json`, lowercase letters, digits and single hyphens. */
export const SOUND_ITEM = /^sound-([a-z0-9]+(?:-[a-z0-9]+)*)\.json$/;

const notFound = () => Response.json({ error: "Not found" }, { status: 404 });

/**
 * One registry item per sound: `/r/sound-<slug>.json`. The MP3 is read from the
 * generated data on disk, and only for a slug the index lists; the request
 * (its host included) never decides what is read or which URLs the item names.
 */
export function soundItemResponse(name: string): Response {
  const match = SOUND_ITEM.exec(name);
  if (!match) return notFound();
  const index = readSoundIndex();
  if (!index) return Response.json({ error: "Sound data unavailable" }, { status: 503 });
  const sound = findSound(match[1]);
  if (!sound) return notFound();
  const mp3 = readSoundMp3(sound);
  if (!mp3) return Response.json({ error: "Sound data unavailable" }, { status: 503 });
  return Response.json(soundRegistryItem(index, sound, mp3), {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
