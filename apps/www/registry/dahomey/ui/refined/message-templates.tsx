"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS } from "@/components/dahomey/refined/refined-ui";
import { fillTemplate, templateVariables } from "@/components/dahomey/refined/screens-core";

export type MessageTemplate = { id: string; name: string; channel: "email" | "sms"; subject?: string; body: string; updated?: string };
export type TemplateVariable = { key: string; label: string; sample: string };

const TEXT = {
  fr: {
    list: "Modèles",
    channel: "Canal",
    email: "E-mail",
    sms: "SMS",
    name: "Nom du modèle",
    subject: "Objet",
    body: "Message",
    insert: "Insérer une variable",
    preview: "Aperçu avec un exemple",
    unknown: (v: string[]) => `Variable inconnue : ${v.join(", ")}`,
    segments: (c: number, s: number) => `${c} caractères · ${s} SMS`,
    add: "Nouveau modèle",
    copyName: "Nouveau modèle",
  },
  en: {
    list: "Templates",
    channel: "Channel",
    email: "Email",
    sms: "SMS",
    name: "Template name",
    subject: "Subject",
    body: "Message",
    insert: "Insert a variable",
    preview: "Preview with a sample",
    unknown: (v: string[]) => `Unknown variable: ${v.join(", ")}`,
    segments: (c: number, s: number) => `${c} characters · ${s} SMS`,
    add: "New template",
    copyName: "New template",
  },
};

/** How many SMS a text takes: 160 characters alone, 153 per part once split. */
export const smsSegments = (length: number) => (length <= 160 ? 1 : Math.ceil(length / 153));

/**
 * The message templates of a back office: the list of templates on one side (name, channel,
 * last change), the editor of the chosen one on the other. Variables written {{like_this}} are
 * inserted at the caret from chips, checked against the known ones, and filled with sample
 * values in a live preview. SMS templates count their characters and parts. Controlled: you
 * keep the templates, the component tells you each change.
 */
export function MessageTemplates({
  templates,
  onChange,
  variables,
  defaultSelected,
  locale = "fr",
  className,
}: {
  templates: MessageTemplate[];
  onChange: (templates: MessageTemplate[]) => void;
  variables: TemplateVariable[];
  defaultSelected?: string;
  locale?: "fr" | "en";
  className?: string;
}) {
  const t = TEXT[locale];
  const uid = React.useId();
  const [selected, setSelected] = React.useState(defaultSelected ?? templates[0]?.id);
  const tpl = templates.find((x) => x.id === selected) ?? templates[0];
  const bodyRef = React.useRef<HTMLTextAreaElement>(null);
  const subjectRef = React.useRef<HTMLInputElement>(null);
  const lastField = React.useRef<"body" | "subject">("body");

  const update = (patch: Partial<MessageTemplate>) => onChange(templates.map((x) => (x.id === tpl.id ? { ...x, ...patch } : x)));

  const insert = (key: string) => {
    const field = lastField.current === "subject" && tpl.channel === "email" ? subjectRef.current : bodyRef.current;
    const prop = field === subjectRef.current ? "subject" : "body";
    const text = (prop === "subject" ? tpl.subject : tpl.body) ?? "";
    const token = `{{${key}}}`;
    const start = field?.selectionStart ?? text.length;
    const end = field?.selectionEnd ?? text.length;
    update({ [prop]: text.slice(0, start) + token + text.slice(end) });
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  if (!tpl) return null;
  const samples = Object.fromEntries(variables.map((v) => [v.key, v.sample]));
  const known = new Set(variables.map((v) => v.key));
  const used = templateVariables(`${tpl.subject ?? ""} ${tpl.body}`);
  const unknown = used.filter((v) => !known.has(v));
  const rendered = (s: string) =>
    fillTemplate(s, samples).map((p, i) =>
      p.variable ? (
        <span
          key={i}
          className={cn(
            "rounded-[3px] px-0.5",
            p.missing ? "bg-[color-mix(in_srgb,var(--destructive)_14%,transparent)] text-destructive" : "bg-[color-mix(in_srgb,var(--primary)_12%,transparent)]",
          )}
        >
          {p.missing ? `{{${p.variable}}}` : p.text}
        </span>
      ) : (
        <React.Fragment key={i}>{p.text}</React.Fragment>
      ),
    );
  const field =
    "w-full rounded-lg bg-[var(--surface-2,var(--muted))] px-3 py-2 text-[13.5px] outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className={cn("@container w-full overflow-hidden rounded-xl bg-[var(--surface-1,var(--card))]", className)}>
      <div className="grid @[700px]:grid-cols-[230px_minmax(0,1fr)]">
        <nav aria-label={t.list} className="border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] p-2 @[700px]:border-r @[700px]:border-b-0">
          <ul className="flex gap-1 overflow-x-auto @[700px]:grid @[700px]:overflow-visible">
            {templates.map((x) => (
              <li key={x.id} className="shrink-0">
                <button
                  type="button"
                  aria-current={x.id === tpl.id ? "true" : undefined}
                  onClick={() => setSelected(x.id)}
                  className={cn(
                    "grid w-full gap-0.5 rounded-lg px-2.5 py-2 text-left",
                    FOCUS,
                    x.id === tpl.id ? "bg-[var(--surface-2,var(--muted))]" : "hover:bg-[var(--surface-2,var(--muted))]",
                  )}
                >
                  <span className="truncate text-[13px] font-medium">{x.name}</span>
                  <span className="font-mono text-[10.5px] text-muted-foreground">
                    {x.channel === "email" ? t.email : t.sms}
                    {x.updated ? ` · ${x.updated}` : ""}
                  </span>
                </button>
              </li>
            ))}
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => {
                  const id = `tpl-${Date.now().toString(36)}`;
                  onChange([...templates, { id, name: t.copyName, channel: "email", subject: "", body: "" }]);
                  setSelected(id);
                }}
                className={cn("flex h-full w-full items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] text-muted-foreground hover:text-foreground", FOCUS)}
              >
                <span aria-hidden="true" className="text-[15px] leading-none">
                  +
                </span>
                {t.add}
              </button>
            </li>
          </ul>
        </nav>

        <div className="grid gap-4 p-4 @[960px]:grid-cols-[minmax(0,1fr)_minmax(0,300px)]">
          <div className="grid content-start gap-3">
            <div className="grid gap-3 @[460px]:grid-cols-[minmax(0,1fr)_auto]">
              <label className="grid gap-1 text-[12px] font-medium text-muted-foreground">
                {t.name}
                <input value={tpl.name} onChange={(e) => update({ name: e.target.value })} className={cn(field, "font-medium text-foreground")} />
              </label>
              <div className="grid gap-1">
                <span id={`${uid}-ch`} className="text-[12px] font-medium text-muted-foreground">
                  {t.channel}
                </span>
                <div role="radiogroup" aria-labelledby={`${uid}-ch`} className="flex h-[37px] gap-0.5 rounded-lg bg-[var(--surface-2,var(--muted))] p-0.5">
                  {(["email", "sms"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      role="radio"
                      aria-checked={tpl.channel === c}
                      tabIndex={tpl.channel === c ? 0 : -1}
                      onClick={() => update({ channel: c })}
                      onKeyDown={(e) => {
                        if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                          e.preventDefault();
                          update({ channel: tpl.channel === "email" ? "sms" : "email" });
                          (e.currentTarget.parentElement?.querySelector(`[aria-checked="false"]`) as HTMLElement | null)?.focus();
                        }
                      }}
                      className={cn(
                        "rounded-md px-3 text-[12.5px]",
                        FOCUS,
                        tpl.channel === c
                          ? "bg-[var(--surface-1,var(--card))] font-medium shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_12%,transparent)]"
                          : "text-muted-foreground",
                      )}
                    >
                      {c === "email" ? t.email : t.sms}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            {tpl.channel === "email" ? (
              <label className="grid gap-1 text-[12px] font-medium text-muted-foreground">
                {t.subject}
                <input
                  ref={subjectRef}
                  value={tpl.subject ?? ""}
                  onFocus={() => (lastField.current = "subject")}
                  onChange={(e) => update({ subject: e.target.value })}
                  className={cn(field, "text-foreground")}
                />
              </label>
            ) : null}
            <label className="grid gap-1 text-[12px] font-medium text-muted-foreground">
              {t.body}
              <textarea
                ref={bodyRef}
                rows={7}
                value={tpl.body}
                onFocus={() => (lastField.current = "body")}
                onChange={(e) => update({ body: e.target.value })}
                className={cn(field, "resize-y font-mono text-[12.5px] leading-relaxed text-foreground")}
              />
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div role="group" aria-label={t.insert} className="flex flex-wrap gap-1">
                {variables.map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => insert(v.key)}
                    title={`{{${v.key}}}`}
                    className={cn("h-7 rounded-md bg-[var(--surface-2,var(--muted))] px-2 font-mono text-[11px] hover:bg-[var(--surface-3,var(--accent))]", FOCUS)}
                  >
                    + {v.label}
                  </button>
                ))}
              </div>
              {tpl.channel === "sms" ? (
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{t.segments(tpl.body.length, smsSegments(tpl.body.length))}</span>
              ) : null}
            </div>
            {unknown.length ? (
              <p role="alert" className="text-[12.5px] text-destructive">
                {t.unknown(unknown)}
              </p>
            ) : null}
          </div>

          <section aria-label={t.preview} className="grid content-start gap-2">
            <p className="font-mono text-[10.5px] tracking-[0.06em] text-muted-foreground uppercase">{t.preview}</p>
            {tpl.channel === "email" ? (
              <div className="rounded-lg bg-background p-3.5 shadow-[0_0_0_1px_color-mix(in_srgb,var(--foreground)_10%,transparent)]">
                <p className="border-b border-[color-mix(in_srgb,var(--foreground)_10%,transparent)] pb-2 text-[13.5px] font-semibold">{rendered(tpl.subject ?? "")}</p>
                <p className="pt-2 text-[13px] leading-relaxed whitespace-pre-wrap">{rendered(tpl.body)}</p>
              </div>
            ) : (
              <div className="max-w-[260px] justify-self-start rounded-2xl rounded-bl-sm bg-[var(--surface-2,var(--muted))] px-3.5 py-2.5 text-[13px] leading-snug whitespace-pre-wrap">
                {rendered(tpl.body)}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
