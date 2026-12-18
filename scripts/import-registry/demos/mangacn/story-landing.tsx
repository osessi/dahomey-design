// The story landing as mangacn's showcase passes it (site/src/block-art.tsx): its pictures from the « Mapless » series.
import { StoryLanding } from "@/registry/dahomey/mangacn/blocks/story-landing/story-landing"
import { artSrc } from "./mapless"

export default function Preview() {
  return <StoryLanding art={{ cover: artSrc("suzu-portrait", 360), guide: artSrc("suzu-face", 96), reader: artSrc("kuro", 96) }} />
}
