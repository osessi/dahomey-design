import { ArrowRight, Copy } from "lucide-react";
import { Magnetic, MagneticInner } from "@/components/dahomey/motion/magnetic";

export default function MagneticDemo() {
  return (
    <div className="grid justify-items-center gap-6">
      <div className="flex items-center gap-6">
      <Magnetic>
        <button
          type="button"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <MagneticInner className="inline-flex items-center gap-2">
            Installer
            <ArrowRight aria-hidden="true" className="size-4" />
          </MagneticInner>
        </button>
      </Magnetic>
      <Magnetic strength={0.5} max={10}>
        <button
          type="button"
          aria-label="Copier la commande"
          className="inline-flex size-11 items-center justify-center rounded-full bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <MagneticInner>
            <Copy aria-hidden="true" className="size-[18px]" />
          </MagneticInner>
        </button>
      </Magnetic>
      </div>
      <p className="font-mono text-[11px] text-muted-foreground">Approche le pointeur</p>
    </div>
  );
}
