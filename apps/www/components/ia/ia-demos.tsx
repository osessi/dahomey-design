"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { formatClock, type ChatMessage } from "@/registry/dahomey/ui/ai/ai-core";
import { AiComposer, type ComposerMessage } from "@/registry/dahomey/ui/ai/ai-composer";
import { useNow } from "@/registry/dahomey/ui/ai/ai-hooks";
import { AiIcon, ICON_BUTTON } from "@/registry/dahomey/ui/ai/ai-icons";
import { AgentAvatar, type AgentActivity } from "@/registry/dahomey/ui/ai/agent-avatar";
import { AgentCard } from "@/registry/dahomey/ui/ai/agent-card";
import { AgentPicker } from "@/registry/dahomey/ui/ai/agent-picker";
import { AudioRecorder, type Recording } from "@/registry/dahomey/ui/ai/audio-recorder";
import { ChatInbox, type InboxConversation } from "@/registry/dahomey/ui/ai/chat-inbox";
import { ChatThread } from "@/registry/dahomey/ui/ai/chat-thread";
import { markdownToText } from "@/registry/dahomey/ui/ai/markdown";
import { OrbVoice, useSpeech, type VoiceActivity } from "@/registry/dahomey/ui/ai/orb-voice";
import { VoiceInput } from "@/registry/dahomey/ui/ai/voice-input";
import { openMicrophone, releaseStream, MIC_FAILURE_TEXT } from "@/registry/dahomey/ui/ai/audio";
import { DEMO_AGENTS, DEMO_COMMANDS, DEMO_MODELS, demoTranscribe, sampleThread } from "./mock";
import { useDemoAssistant } from "./use-assistant";

export type IaDemoSize = "full" | "card";

const PANEL = "rounded-xl bg-[color-mix(in_oklab,var(--background)_45%,var(--surface-1,var(--card)))]";

/** A live demo of one item of the AI family. */
export function IaDemo({ slug, size = "full" }: { slug: string; size?: IaDemoSize }) {
  switch (slug) {
    case "ai-composer":
      return <ComposerDemo />;
    case "voice-input":
      return <VoiceInputDemo />;
    case "audio-recorder":
      return <RecorderDemo />;
    case "orb-voice":
      return <OrbVoiceDemo />;
    case "chat-thread":
      return <ThreadDemo size={size} />;
    case "chat-inbox":
      return <InboxDemo size={size} />;
    case "agent-card":
      return <AgentCardDemo size={size} />;
    case "agent-picker":
      return <AgentPickerDemo />;
    default:
      return null;
  }
}

/* ───────────── Saisie ───────────── */

function ComposerDemo() {
  const [sent, setSent] = React.useState<ComposerMessage[]>([]);
  const [busy, setBusy] = React.useState(false);
  const timer = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <div className="grid min-h-[360px] content-end gap-4 rounded-xl bg-[color-mix(in_oklab,var(--background)_50%,var(--surface-1))] p-4 sm:p-8">
      <AiComposer
        commands={DEMO_COMMANDS}
        models={DEMO_MODELS}
        onTranscribe={demoTranscribe}
        busy={busy}
        onStop={() => (window.clearTimeout(timer.current), setBusy(false))}
        onSend={(m) => {
          setSent((list) => [m, ...list].slice(0, 3));
          setBusy(true);
          timer.current = window.setTimeout(() => setBusy(false), 3200);
        }}
        className="mx-auto w-full max-w-[680px]"
      />
      <div className="mx-auto w-full max-w-[680px]" aria-live="polite">
        {sent.length === 0 ? (
          <p className="text-center text-[12.5px] text-muted-foreground">Tape « / » pour les commandes, glisse un fichier, ou dicte. Ce qui est envoyé s&apos;affiche ici.</p>
        ) : (
          <ul className="grid gap-1.5">
            {sent.map((m, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-x-2 gap-y-1 font-mono text-[11.5px] text-muted-foreground">
                <span className="text-foreground">onSend</span>
                {m.command && <span>/{m.command.name}</span>}
                <span className="min-w-0 truncate text-foreground/80">« {m.text || "…"} »</span>
                {m.files.length > 0 && <span>{m.files.length} fichier(s)</span>}
                <span>modèle {m.model}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ───────────── Voix ───────────── */

function VoiceInputDemo() {
  const [text, setText] = React.useState("");
  return (
    <div className="grid gap-5 rounded-xl bg-[color-mix(in_oklab,var(--background)_50%,var(--surface-1))] p-4 sm:p-8">
      <div className="flex flex-wrap items-start justify-center gap-4">
        <div className="grid gap-2">
          <span className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">Appuyer</span>
          <VoiceInput onTranscribe={demoTranscribe} onText={setText} />
        </div>
        <div className="grid gap-2">
          <span className="font-mono text-[11px] tracking-[0.06em] text-muted-foreground uppercase">Maintenir</span>
          <VoiceInput mode="hold" onTranscribe={demoTranscribe} onText={setText} />
        </div>
      </div>
      <p className="text-center text-[13px] text-muted-foreground" aria-live="polite">
        {text ? (
          <>
            Transcription : <span className="text-foreground">« {text} »</span>
          </>
        ) : (
          "L'onde suit ton vrai micro. La transcription de cette démo est simulée."
        )}
      </p>
    </div>
  );
}

function RecorderDemo() {
  const [rec, setRec] = React.useState<Recording | null>(null);
  return (
    <div className="grid justify-items-center gap-3 rounded-xl bg-[color-mix(in_oklab,var(--background)_50%,var(--surface-1))] p-4 sm:p-8">
      <AudioRecorder onChange={setRec} maxMs={120_000} />
      <p className="font-mono text-[11.5px] text-muted-foreground" aria-live="polite">
        {rec ? `onChange : ${rec.file.name}, ${formatClock(rec.durationMs)}, ${Math.round(rec.file.size / 1024)} Ko` : "Enregistre, mets en pause, réécoute, télécharge."}
      </p>
    </div>
  );
}

const ORB_PHRASE = "Bonjour, je suis Ifa. Quand je parle, mon contour suit chaque mot de ma voix.";

function OrbVoiceDemo() {
  const speech = useSpeech("fr-FR");
  const [mic, setMic] = React.useState<MediaStream | null>(null);
  const [note, setNote] = React.useState("");
  React.useEffect(() => () => releaseStream(mic), [mic]);
  const activity: VoiceActivity = speech.speaking ? "speaking" : mic ? "listening" : "idle";
  const label = { idle: "Au repos", listening: "À l'écoute", thinking: "Réfléchit", speaking: "Parle" }[activity];
  const listen = async () => {
    if (mic) return setMic(null);
    speech.cancel();
    const r = await openMicrophone();
    if (r.ok) setMic(r.stream);
    else setNote(MIC_FAILURE_TEXT[r.reason]);
  };
  return (
    <div className="grid justify-items-center gap-4 rounded-xl bg-[color-mix(in_oklab,var(--background)_50%,var(--surface-1))] px-4 py-8">
      <OrbVoice activity={activity} input={mic} output={speech.level} size={168} label={`Ifa, ${label.toLowerCase()}`} />
      <p className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase" aria-live="polite">
        {label}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" aria-pressed={Boolean(mic)} onClick={() => void listen()} className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-surface-3 px-3.5 text-[13.5px] font-medium outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_14%,var(--surface-2))] focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground">
          <AiIcon name="mic" />
          {mic ? "Arrêter l'écoute" : "Écouter"}
        </button>
        <button
          type="button"
          disabled={!speech.supported}
          onClick={() => {
            setMic(null);
            if (speech.speaking) speech.cancel();
            else void speech.speak(ORB_PHRASE);
          }}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-surface-3 px-3.5 text-[13.5px] font-medium outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_14%,var(--surface-2))] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        >
          <AiIcon name={speech.speaking ? "stop" : "volume"} />
          {speech.speaking ? "Se taire" : "Parler"}
        </button>
      </div>
      {(note || !speech.supported) && <p className="text-[12.5px] text-muted-foreground">{note || "La synthèse vocale n'est pas disponible dans ce navigateur."}</p>}
    </div>
  );
}

/* ───────────── Conversation ───────────── */

function ThreadDemo({ size }: { size: IaDemoSize }) {
  const now = useNow();
  if (!now) return <div aria-busy="true" className={cn(PANEL, size === "card" ? "h-[520px]" : "h-[620px]")} />;
  return <ThreadDemoLive size={size} now={now.getTime()} />;
}

function ThreadDemoLive({ size, now }: { size: IaDemoSize; now: number }) {
  const chat = useDemoAssistant(sampleThread(now));
  return (
    <div className={cn(PANEL, "flex flex-col overflow-hidden", size === "card" ? "h-[520px]" : "h-[620px]")}>
      <ChatThread
        messages={chat.messages}
        label="Conversation d'exemple"
        assistant={{ name: "Ifa" }}
        onFeedback={chat.feedback}
        onRetry={chat.retry}
        className="min-h-0 flex-1"
        footer={
          <div className="mx-auto w-full max-w-[720px] px-4 pb-4">
            <AiComposer onSend={chat.send} busy={chat.busy} onStop={chat.stop} commands={DEMO_COMMANDS} placeholder="Réponds, ou tape / pour les commandes" />
          </div>
        }
      />
    </div>
  );
}

const CONTACTS = [
  { id: "c1", title: "Afiavi Houngbo", preview: "Merci, la facture est bien arrivée.", min: 4, unread: 2, pinned: true, subtitle: "Cliente · Cotonou", agent: "senami" },
  { id: "c2", title: "Codeur", preview: "J'ai relu la fonction : deux tests manquent.", min: 26, unread: 0, subtitle: "Agent · revue de code", agent: "codeur" },
  { id: "c3", title: "Koffi Agossou", preview: "Peut-on décaler la démo à jeudi ?", min: 95, unread: 1, subtitle: "Prospect · Porto-Novo", agent: "ifa" },
  { id: "c4", title: "Dossou", preview: "Le paiement du 2 décembre est rapproché.", min: 60 * 20, unread: 0, subtitle: "Agent · facturation", agent: "dossou" },
  { id: "c5", title: "Sèna Dossa", preview: "Le lien d'installation fonctionne, merci !", min: 60 * 30, unread: 0, subtitle: "Développeuse · Lomé", agent: "ifa" },
];

const THREADS: Record<string, { from: "user" | "assistant"; text: string; min: number }[]> = {
  c1: [
    { from: "assistant", text: "Bonjour Afiavi, votre facture de novembre est disponible. Voulez-vous que je l'envoie par e-mail ?", min: 9 },
    { from: "user", text: "Oui, à l'adresse habituelle s'il vous plaît.", min: 6 },
    { from: "assistant", text: "C'est fait : envoyée à **afiavi@exemple.bj**. Elle comprend les **3 licences** et le support.", min: 5 },
    { from: "user", text: "Merci, la facture est bien arrivée.", min: 4 },
  ],
  c2: [
    { from: "user", text: "Peux-tu relire `encodeWav` ?", min: 30 },
    { from: "assistant", text: "J'ai relu la fonction : deux tests manquent.\n\n1. Les échantillons hors de **-1…1** doivent être bornés.\n2. L'en-tête doit annoncer `36 + taille` octets.", min: 26 },
  ],
  c3: [
    { from: "assistant", text: "La démo est prévue mercredi à 10 h.", min: 120 },
    { from: "user", text: "Peut-on décaler la démo à jeudi ?", min: 95 },
  ],
  c4: [{ from: "assistant", text: "Le paiement du 2 décembre est rapproché.", min: 60 * 20 }],
  c5: [
    { from: "user", text: "La commande `pnpm dlx shadcn add` marche avec le registre ?", min: 60 * 31 },
    { from: "assistant", text: "Oui : ajoute le registre `@dahomey` à `components.json`, puis installe un élément par son nom.", min: 60 * 30 + 2 },
    { from: "user", text: "Le lien d'installation fonctionne, merci !", min: 60 * 30 },
  ],
};

function InboxDemo({ size }: { size: IaDemoSize }) {
  const now = useNow();
  if (!now) return <div aria-busy="true" className={cn(PANEL, size === "card" ? "h-[560px]" : "h-[660px]")} />;
  return <InboxLive size={size} now={now.getTime()} />;
}

function InboxLive({ size, now }: { size: IaDemoSize; now: number }) {
  const [threads, setThreads] = React.useState(() =>
    Object.fromEntries(
      Object.entries(THREADS).map(([id, list]) => [
        id,
        list.map((m, i): ChatMessage => ({ id: `${id}-${i}`, role: m.from, content: m.text, createdAt: now - m.min * 60_000, status: m.from === "assistant" ? "done" : undefined })),
      ]),
    ),
  );
  const [read, setRead] = React.useState<Set<string>>(() => new Set(["c1"]));
  const conversations: InboxConversation[] = CONTACTS.map((c) => {
    const agent = DEMO_AGENTS.find((a) => a.id === c.agent)!;
    const list = threads[c.id];
    const last = list[list.length - 1];
    return {
      id: c.id,
      title: c.title,
      preview: last ? markdownToText(last.content) : c.preview,
      updatedAt: last ? last.createdAt : now,
      unread: read.has(c.id) ? 0 : c.unread,
      pinned: c.pinned,
      subtitle: c.subtitle,
      avatar: c.title === agent.name ? <span className="inline-flex size-full items-center justify-center bg-surface-3"><AgentAvatar agent={agent} size={36} /></span> : undefined,
    };
  });
  return (
    <ChatInbox
      className={size === "card" ? "h-[560px]" : "h-[660px]"}
      conversations={conversations}
      defaultValue="c1"
      onValueChange={(id) => setRead((s) => new Set(s).add(id))}
      thread={(c) => (
        <ChatThread
          key={c.id}
          label={`Messages avec ${c.title}`}
          messages={threads[c.id]}
          assistant={{ name: "Sènami" }}
          user={{ name: c.title }}
          className="h-full"
          footer={
            <div className="px-3 pb-3">
              <AiComposer
                placeholder={`Répondre à ${c.title}`}
                onSend={({ text }) => setThreads((t) => ({ ...t, [c.id]: [...t[c.id], { id: `${c.id}-${Date.now()}`, role: "assistant", content: text, createdAt: Date.now(), status: "done" }] }))}
              />
            </div>
          }
        />
      )}
      details={(c) => {
        const meta = CONTACTS.find((x) => x.id === c.id)!;
        const agent = DEMO_AGENTS.find((a) => a.id === meta.agent)!;
        return (
          <div className="grid gap-5">
            <div className="grid justify-items-center gap-2 rounded-lg bg-surface-2 p-4 text-center">
              <span className="inline-flex size-14 items-center justify-center overflow-hidden rounded-full bg-surface-3">
                <AgentAvatar agent={agent} size={56} />
              </span>
              <span className="text-[14px] font-semibold">{c.title}</span>
              <span className="text-[12px] text-muted-foreground">{meta.subtitle}</span>
            </div>
            <dl className="grid gap-3 text-[12.5px]">
              <div className="grid gap-0.5">
                <dt className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">Suivi par</dt>
                <dd>
                  {agent.name} · {agent.role}
                </dd>
              </div>
              <div className="grid gap-0.5">
                <dt className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">Messages</dt>
                <dd>{threads[c.id].length}</dd>
              </div>
              <div className="grid gap-1">
                <dt className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">Étiquettes</dt>
                <dd className="flex flex-wrap gap-1">
                  {(agent.skills ?? []).map((s) => (
                    <span key={s} className="rounded-[5px] bg-surface-2 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {s}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        );
      }}
      actions={() => (
        <button type="button" aria-label="Archiver" className={ICON_BUTTON}>
          <AiIcon name="archive" />
        </button>
      )}
    />
  );
}

/* ───────────── Agents ───────────── */

function AgentCardDemo({ size }: { size: IaDemoSize }) {
  const [chosen, setChosen] = React.useState("ifa");
  const shown = size === "card" ? DEMO_AGENTS.slice(0, 3) : DEMO_AGENTS.slice(0, 3);
  return (
    <div className="grid gap-3 rounded-xl bg-[color-mix(in_oklab,var(--background)_50%,var(--surface-1))] p-3 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
      {shown.map((a) => (
        <AgentCard key={a.id} agent={a} selected={chosen === a.id} onSelect={(x) => setChosen(x.id)} onChat={(x) => setChosen(x.id)} onCall={a.id === "echo" || a.id === "ifa" ? () => setChosen(a.id) : undefined} className="max-w-none" />
      ))}
    </div>
  );
}

function AgentPickerDemo() {
  const [id, setId] = React.useState("ifa");
  const agent = DEMO_AGENTS.find((a) => a.id === id)!;
  return (
    <div className="grid gap-6 rounded-xl bg-[color-mix(in_oklab,var(--background)_50%,var(--surface-1))] p-4 sm:p-8">
      <div className="mx-auto flex w-full max-w-[560px] items-center gap-2 rounded-[14px] bg-surface-1 p-2">
        <AgentPicker agents={DEMO_AGENTS} value={id} onValueChange={setId} />
        <span className="ml-auto pr-2 text-[12.5px] text-muted-foreground">Dans une barre d&apos;outils</span>
      </div>
      <div className="mx-auto grid w-full max-w-[320px] gap-1.5">
        <span className="text-[13px] font-medium">Agent de la conversation</span>
        <AgentPicker agents={DEMO_AGENTS} value={id} onValueChange={setId} variant="field" />
        <span className="text-[12px] text-muted-foreground">
          {agent.name} répondra dans cette conversation.
        </span>
      </div>
    </div>
  );
}

/* ───────────── The full assistant ───────────── */

const SUGGESTIONS = [
  { command: "recherche", text: "Le royaume du Dahomey" },
  { command: "code", text: "Mesurer le niveau du micro" },
  { command: "resume", text: "Cette page" },
];

/**
 * The family together: an agent picker, Ifa's orb that listens to the dictation and speaks
 * the answers, a thread fed by a stream parser, the composer with commands, files and voice.
 */
export function AssistantDemo() {
  const chat = useDemoAssistant();
  const speech = useSpeech("fr-FR");
  const [agentId, setAgentId] = React.useState("ifa");
  const [voiceOut, setVoiceOut] = React.useState(false);
  const [mic, setMic] = React.useState<MediaStream | null>(null);
  const agent = DEMO_AGENTS.find((a) => a.id === agentId)!;
  const last = chat.messages[chat.messages.length - 1];
  const working = chat.busy && last?.role === "assistant" && (last.status === "thinking" || last.tools?.some((t) => t.status === "running"));
  const activity: VoiceActivity = mic ? "listening" : speech.speaking ? "speaking" : working ? "thinking" : chat.busy ? "speaking" : "idle";

  // Read each finished answer aloud when asked to.
  const spoken = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!voiceOut || !last || last.role !== "assistant" || last.status !== "done" || spoken.current === last.id) return;
    spoken.current = last.id;
    void speech.speak(markdownToText(last.content).replace(/\[\d+\]/g, ""));
  }, [voiceOut, last, speech]);

  const send = (m: Parameters<typeof chat.send>[0]) => {
    speech.cancel();
    chat.send({ ...m, model: DEMO_MODELS.find((x) => x.id === m.model)?.label.toLowerCase() ?? m.model });
  };

  const face = (size: number) =>
    agent.avatar.type === "orb" ? (
      <OrbVoice activity={activity} input={mic} output={speech.speaking ? speech.level : undefined} size={size} />
    ) : (
      <AgentAvatar agent={agent} size={size} activity={activity as AgentActivity} level={mic ? undefined : speech.speaking ? speech.level : undefined} />
    );

  return (
    <div className="flex h-[700px] flex-col overflow-hidden rounded-xl bg-[color-mix(in_oklab,var(--background)_45%,var(--surface-1,var(--card)))] max-sm:h-[640px]" data-testid="ia-assistant">
      <header className="flex h-14 shrink-0 items-center gap-1.5 px-3">
        {chat.messages.length > 0 && <span className="inline-flex size-9 items-center justify-center">{face(36)}</span>}
        <AgentPicker agents={DEMO_AGENTS} value={agentId} onValueChange={setAgentId} hideAvatar={chat.messages.length > 0} />
        <span className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-pressed={voiceOut}
            disabled={!speech.supported}
            title={speech.supported ? "Lire les réponses à voix haute" : "Synthèse vocale indisponible ici"}
            onClick={() => {
              if (voiceOut) speech.cancel();
              setVoiceOut(!voiceOut);
            }}
            className={cn(ICON_BUTTON, "w-auto gap-1.5 px-2.5 text-[13px] aria-pressed:bg-surface-3 aria-pressed:text-foreground")}
          >
            <AiIcon name={voiceOut ? "volume" : "volumeOff"} />
            <span className="max-sm:sr-only">Voix</span>
          </button>
          <button type="button" onClick={() => (speech.cancel(), chat.reset())} disabled={chat.messages.length === 0} className={cn(ICON_BUTTON, "w-auto gap-1.5 px-2.5 text-[13px]")}>
            <AiIcon name="retry" />
            <span className="max-sm:sr-only">Nouvelle conversation</span>
          </button>
        </span>
      </header>
      <ChatThread
        messages={chat.messages}
        assistant={{ name: agent.name, avatar: agent.avatar.type === "orb" ? undefined : <AgentAvatar agent={agent} size={24} /> }}
        onFeedback={chat.feedback}
        onRetry={chat.retry}
        className="min-h-0 flex-1"
        empty={
          <div className="grid max-w-[520px] justify-items-center gap-4 text-center">
            {face(132)}
            <div className="grid gap-1">
              <h3 className="text-[22px] font-semibold tracking-[-0.02em]">Que puis-je faire pour toi ?</h3>
              <p className="text-[13.5px] text-muted-foreground">Réponses écrites à l&apos;avance, jouées comme un vrai flux. Dicte avec le micro : l&apos;orbe t&apos;écoute.</p>
            </div>
            <ul className="mt-1 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <li key={s.command}>
                  <button
                    type="button"
                    onClick={() => send({ text: s.text, files: [], command: DEMO_COMMANDS.find((c) => c.name === s.command) })}
                    className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-surface-2 px-3 text-[13px] outline-none transition-colors hover:bg-surface-3 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                  >
                    <span className="font-mono text-[12px] text-[color-mix(in_oklab,var(--primary)_60%,var(--foreground))]">/{s.command}</span>
                    {s.text}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        }
        footer={
          <div className="mx-auto w-full max-w-[760px] px-3 pb-3 sm:px-4 sm:pb-4">
            <AiComposer
              onSend={send}
              busy={chat.busy}
              onStop={chat.stop}
              commands={DEMO_COMMANDS}
              models={DEMO_MODELS}
              onTranscribe={demoTranscribe}
              onVoiceStream={setMic}
              placeholder={`Demande à ${agent.name}, ou tape / pour les commandes`}
            />
          </div>
        }
      />
    </div>
  );
}
