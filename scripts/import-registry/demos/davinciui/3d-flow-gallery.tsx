import { FlowGallery } from "@/registry/dahomey/davinciui/3d-flow-gallery";
import { useSiteMode } from "./preloader-stage";

// DavinciUI's demo with Dahomey's photos: the tunnel streams toward the camera; scroll or drag to steer it.
const images = ["ganvie-lac", "kente-metier", "ouidah-fresque", "ganvie-pirogue", "cotonou-plage", "abomey-bougainvillier"].map((name) => `/demo-media/photos/${name}.webp`);

export default function Preview() {
  return (
    <div className="mx-auto h-[560px] w-[960px]">
      <FlowGallery images={images} theme={useSiteMode()} className="h-full w-full" />
    </div>
  );
}
