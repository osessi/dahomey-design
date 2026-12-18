import { PreloaderProV4 } from "@/registry/dahomey/davinciui/editorial-card-arc-preloader";
import { PreloaderStage } from "./preloader-stage";

// DavinciUI's demo with Dahomey's photos of Bénin, replayable inside its frame.
const cards = [
  { src: "/demo-media/photos/ganvie-lac.webp", title: "Le lac" },
  { src: "/demo-media/photos/kente-metier.webp", title: "Le métier" },
  { src: "/demo-media/photos/ouidah-fresque.webp", title: "La fresque" },
  { src: "/demo-media/photos/ganvie-pirogue.webp", title: "La pirogue" },
  { src: "/demo-media/photos/cotonou-plage.webp", title: "La plage" },
  { src: "/demo-media/photos/abomey-bougainvillier.webp", title: "Abomey" },
  { src: "/demo-media/photos/kente-motifs.webp", title: "Les motifs" },
];

export default function Preview() {
  return (
    <div className="h-[450px] w-[720px]">
      <PreloaderStage>
        {(done) => <PreloaderProV4 cards={cards} featuredIndex={3} featuredTitle="Ganvié" label="Chargement" background="var(--surface-1)" textColor="var(--foreground)" mutedColor="var(--muted-foreground)" lockScroll={false} oncePerSession={false} onComplete={done} />}
      </PreloaderStage>
    </div>
  );
}
