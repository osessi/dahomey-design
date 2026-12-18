import { Bot3D } from "@/registry/dahomey/ui/bot-3d/bot-3d";

const AGENTS = [
  { name: "Gbèto", role: "Agent généraliste", kind: "orb", eyes: "almond", state: "listening" },
  { name: "Codeur", role: "Revue de code", kind: "cube", eyes: "visor", state: "thinking" },
  { name: "Écho", role: "Assistant vocal", kind: "drone", eyes: "almond", state: "speaking" },
  { name: "Nanà", role: "Santé et bien-être", kind: "blob", eyes: "round", state: "idle" },
  { name: "Sènami", role: "Ventes", kind: "android", eyes: "almond", state: "speaking" },
  { name: "Dossou", role: "Facturation", kind: "monitor", eyes: "pixel", state: "thinking" },
] as const;

export default function Bot3DDemo() {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      {AGENTS.map((agent) => (
        <figure key={agent.name} className="grid justify-items-center gap-1 text-center text-sm">
          <Bot3D kind={agent.kind} eyes={agent.eyes} state={agent.state} size={140} label={`${agent.name}, ${agent.role}`} />
          <figcaption>
            {agent.name}
            <span className="block text-xs text-muted-foreground">{agent.role}</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
