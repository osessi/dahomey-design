import { EditorialWipePreloader } from "@/registry/dahomey/davinciui/editorial-wipe-preloader";
import { PreloaderStage } from "./preloader-stage";

// DavinciUI's demo in its container mode, on Dahomey's surfaces, replayable inside its frame.
export default function Preview() {
  return (
    <div className="h-[450px] w-[720px]">
      <PreloaderStage>
        {(done) => (
          <EditorialWipePreloader
            mode="container"
            disableScroll={false}
            duration={2600}
            darkColor="var(--surface-1)"
            lightColor="var(--foreground)"
            accentColor="var(--primary)"
            counterDarkColor="var(--muted-foreground)"
            counterLightColor="var(--muted-foreground)"
            loadingLabel="CHARGEMENT"
            onComplete={done}
          />
        )}
      </PreloaderStage>
    </div>
  );
}
