import { PreloaderPro } from "@/registry/dahomey/davinciui/preloader-pro";
import { PreloaderStage } from "./preloader-stage";

// DavinciUI's demo in its preview mode (sized for a panel), in the theme's primary, without the red glow.
export default function Preview() {
  return (
    <div className="h-[450px] w-[720px]">
      <PreloaderStage>
        {(done) => (
          <PreloaderPro mode="preview" text="LAGUNE" progressColor="var(--primary)" backgroundColor="var(--surface-1)" textColor="var(--foreground)" loaderBackground="var(--foreground)" onComplete={done} />
        )}
      </PreloaderStage>
    </div>
  );
}
