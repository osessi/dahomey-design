import { Stagger, StaggerItem } from "@/components/dahomey/motion/stagger";

const THEMES = [
  { name: "Latérite", color: "#c4521a" },
  { name: "Kente", color: "#238052" },
  { name: "Ouidah", color: "#3172e0" },
  { name: "Ganvié", color: "#1f9bb0" },
];

export default function StaggerDemo() {
  return (
    <Stagger as="ul" step={0.08} className="grid w-full max-w-[300px] gap-1.5" aria-label="Thèmes">
      {THEMES.map((theme) => (
        <StaggerItem as="li" key={theme.name} className="flex h-9 items-center gap-3 rounded-lg bg-muted px-3 text-sm">
          <span aria-hidden="true" className="size-3 rounded-full" style={{ background: theme.color }} />
          <span className="flex-1 font-medium">{theme.name}</span>
          <span className="font-mono text-[11px] text-muted-foreground">{theme.color}</span>
        </StaggerItem>
      ))}
    </Stagger>
  );
}
