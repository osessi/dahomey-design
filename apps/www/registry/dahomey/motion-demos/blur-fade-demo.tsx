import { BlurFade } from "@/components/dahomey/motion/blur-fade";

export default function BlurFadeDemo() {
  return (
    <div className="grid max-w-[400px] gap-3 text-center">
      <BlurFade>
        <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">Mise au point</p>
      </BlurFade>
      <BlurFade delay={0.15}>
        <p className="text-2xl font-semibold tracking-[-0.03em] text-balance">Ce qui compte apparaît net, au bon moment.</p>
      </BlurFade>
      <BlurFade delay={0.3}>
        <p className="text-sm text-muted-foreground">Chaque bloc a son propre délai : la page se compose sous les yeux.</p>
      </BlurFade>
    </div>
  );
}
