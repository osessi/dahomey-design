import { PreloaderProV5 } from "@/registry/dahomey/davinciui/masked-arc-preloader";
import { PreloaderStage } from "./preloader-stage";

// DavinciUI's demo with Dahomey's photos of Bénin and a neutral brand, replayable inside its frame.
const images = [
  "/demo-media/photos/ganvie-maison.webp",
  "/demo-media/photos/kente-bandes.webp",
  "/demo-media/photos/ouidah-tata.webp",
  "/demo-media/photos/ganvie-mangrove.webp",
  "/demo-media/photos/cotonou-fleurs.webp",
  "/demo-media/photos/kente-tafi.webp",
  "/demo-media/photos/ouidah-boutique.webp",
  "/demo-media/photos/ganvie-restaurant.webp",
];

export default function Preview() {
  return (
    <div className="h-[450px] w-[720px]">
      <PreloaderStage>
        {(done) => <PreloaderProV5 images={images} brandName="Lagune" introText="Pensé avec soin." backgroundColor="var(--surface-1)" textColor="var(--foreground)" disableScrollDuringPlayback={false} playOncePerSession={false} onComplete={done} />}
      </PreloaderStage>
    </div>
  );
}
