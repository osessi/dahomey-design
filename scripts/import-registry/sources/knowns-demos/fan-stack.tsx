import { FanStack } from "@/components/ui/knowns/fan-stack";
import { RENDERS } from "./_kit";

export default function Demo() {
  return (
    <div className="grid h-[320px] w-[520px] place-items-center">
      <FanStack spread={36} gap={56} className="h-60 w-44" cardClassName="rounded-xl bg-surface-3" label="Objets de la collection 3D">
        {RENDERS.map((src) => (
          <img key={src} src={src} alt="" className="size-full object-cover" />
        ))}
      </FanStack>
    </div>
  );
}
