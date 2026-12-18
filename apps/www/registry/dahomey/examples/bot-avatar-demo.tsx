import { BotAvatar } from "@/registry/dahomey/ui/bot-avatar";

const AGENTS = [
  { seed: "Agbo", role: "Support client", state: "listening" },
  { seed: "Sènami", role: "Ventes", state: "speaking" },
  { seed: "Houénou", role: "Traduction", state: "thinking" },
] as const;

export default function BotAvatarDemo() {
  return (
    <div className="grid justify-items-center gap-8">
      <div className="flex items-end gap-4">
        <BotAvatar seed="Gbèto" size="sm" />
        <BotAvatar seed="Gbèto" size="md" />
        <BotAvatar seed="Gbèto" size="lg" />
        <BotAvatar seed="Gbèto" size="xl" parts={{ eyes: "almond" }} />
      </div>
      <ul className="grid gap-2">
        {AGENTS.map((agent) => (
          <li key={agent.seed} className="flex items-center gap-3 rounded-lg bg-[var(--surface-1,var(--card))] py-1.5 pr-4 pl-1.5 text-sm">
            <BotAvatar seed={agent.seed} state={agent.state} size="md" alt="" />
            <span className="grid">
              <b className="font-medium">{agent.seed}</b>
              <span className="text-xs text-muted-foreground">{agent.role}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3">
        <BotAvatar seed="support@acme.io" variant="flat" size="lg" />
        <BotAvatar seed="support@acme.io" variant="line" size="lg" />
        <BotAvatar seed="support@acme.io" variant="duotone" size="lg" shape="circle" />
      </div>
    </div>
  );
}
