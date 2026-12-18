"use client";

/**
 * Action Panel, from ReactFrame (https://reactframe.com).
 * Copyright (c) 2026 ReactFrame. MIT licence.
 * Adapted for Dahomey Design: Dahomey tokens and paths. See THIRD_PARTY.md.
 */

import { useMode } from "../kit/use-mode";
import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ActionPanelProps {
  billingEmail?: string;
  members?: string[];
  workspace?: string;
  onExport?: () => Promise<object> | object;
  onEmailChange?: (email: string) => void;
  onTransfer?: (member: string) => void;
  onLeave?: () => void;
  theme?: "dark" | "light";
  className?: string;
}

const PALETTES = {
  dark: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 36%, transparent)", card: "var(--surface-1)", well: "var(--surface-2)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 6%, transparent)", input: "var(--surface-1)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 60%, transparent)", track: "color-mix(in srgb, var(--foreground) 8%, transparent)" },
  light: { bg: "var(--background)", text: "var(--foreground)", muted: "color-mix(in srgb, var(--foreground) 62%, transparent)", faint: "color-mix(in srgb, var(--foreground) 40%, transparent)", card: "var(--surface-1)", well: "var(--background)", border: "color-mix(in srgb, var(--foreground) 9%, transparent)", chip: "color-mix(in srgb, var(--foreground) 5%, transparent)", input: "var(--background)", on: "var(--foreground)", onText: "var(--background)", green: "var(--brand-3)", amber: "var(--primary)", red: "var(--destructive)", ring: "color-mix(in srgb, var(--foreground) 50%, transparent)", track: "color-mix(in srgb, var(--foreground) 7%, transparent)" },
};
const CODES = ["4F7Q-2KXM", "9TPL-AH3D", "XR8C-6N2B", "M3VD-QW7E", "J8KZ-5UYP", "B2HN-T9RF"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ActionPanel({ billingEmail = "billing@example.com", members = ["Koffi Houngbo", "Aïcha Bello", "Adjoa Tchibozo"], workspace = "Atlantique", onExport, onEmailChange, onTransfer, onLeave, theme: themeProp, className }: ActionPanelProps) {
  const theme = useMode(themeProp);
  const p = PALETTES[theme];
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [exportState, setExportState] = React.useState<"idle" | "working" | "ready">("idle");
  const [progress, setProgress] = React.useState(0);
  const [file, setFile] = React.useState<string | null>(null);
  const [mfa, setMfa] = React.useState(false);
  const [codesCopied, setCodesCopied] = React.useState(false);
  const [email, setEmail] = React.useState(billingEmail);
  const [draft, setDraft] = React.useState(billingEmail);
  const [editingEmail, setEditingEmail] = React.useState(false);
  const [emailSaved, setEmailSaved] = React.useState(false);
  const [owner, setOwner] = React.useState("");
  const [transferStep, setTransferStep] = React.useState<0 | 1 | 2>(0);
  const [leaveText, setLeaveText] = React.useState("");
  const [left, setLeft] = React.useState(false);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  // Stable callback ref: focuses an element once when it mounts.
  const focusOnce = React.useCallback((el: HTMLElement | null) => el?.focus({ preventScroll: true }), []);
  const focusSelect = React.useCallback((el: HTMLInputElement | null) => {
    el?.focus({ preventScroll: true });
    el?.select();
  }, []);
  React.useEffect(() => {
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);
  React.useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file);
    },
    [file],
  );
  React.useEffect(() => {
    if (!codesCopied && !emailSaved) return;
    const t = setTimeout(() => {
      setCodesCopied(false);
      setEmailSaved(false);
    }, 1800);
    return () => clearTimeout(t);
  }, [codesCopied, emailSaved]);

  const startExport = async () => {
    setExportState("working");
    setProgress(0);
    const steps = reduce ? 1 : 12;
    for (let i = 1; i <= steps; i++) timers.current.push(setTimeout(() => setProgress(i / steps), i * 120));
    const data = onExport ? await onExport() : { workspace, exportedAt: "2026-11-01T15:00:00Z", members: members.length + 1, projects: 14, documents: 238 };
    timers.current.push(
      setTimeout(() => {
        setFile(URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })));
        setExportState("ready");
      }, steps * 120 + 150),
    );
  };

  const ring = { ["--tw-ring-color" as string]: p.ring, ["--tw-ring-offset-color" as string]: p.card } as React.CSSProperties;
  const focus = "outline-none focus-visible:ring-2 focus-visible:ring-offset-2";
  const btn = cn("flex h-9 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3.5 text-[13px] font-medium disabled:cursor-not-allowed disabled:opacity-40", focus);
  const panel = (id: string, title: string, desc: React.ReactNode, action: React.ReactNode, body?: React.ReactNode, danger = false) => (
    <section className="rounded-xl border p-5 @[640px]:p-6" style={{ background: p.card, borderColor: danger ? `color-mix(in srgb, ${p.red} 40%, transparent)` : p.border }} aria-labelledby={`${uid}-${id}`}>
      <div className="flex flex-col gap-4 @[640px]:flex-row @[640px]:items-start @[640px]:justify-between">
        <div className="min-w-0 @[640px]:max-w-[60%]">
          <h3 id={`${uid}-${id}`} className="m-0 text-[15px] font-semibold" style={{ color: danger ? p.red : p.text }}>
            {title}
          </h3>
          <div className="mt-1 text-[13.5px] leading-[1.55]" style={{ color: p.muted }}>
            {desc}
          </div>
        </div>
        {action}
      </div>
      {body}
    </section>
  );

  return (
    <section className={cn("@container w-full", className)} style={{ background: p.bg, color: p.text }}>
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-10 @[640px]:px-6 @[640px]:py-14">
        {/* Export */}
        {panel(
          "export",
          "Export your data",
          "Download every project, document and member list as a single JSON file.",
          <AnimatePresence mode="wait" initial={false}>
            {exportState === "ready" && file ? (
              <motion.a key="dl" href={file} download={`${workspace.toLowerCase()}-export.json`} initial={reduce ? false : { opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={cn(btn, "no-underline")} style={{ background: p.green, color: p.onText, ...ring }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
                </svg>
                Download export
              </motion.a>
            ) : (
              <motion.button key="go" type="button" onClick={startExport} disabled={exportState === "working"} className={cn(btn, "border")} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}>
                {exportState === "working" ? `Preparing… ${Math.round(progress * 100)}%` : "Start export"}
              </motion.button>
            )}
          </AnimatePresence>,
          <AnimatePresence initial={false}>
            {exportState === "working" && (
              <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-4 h-1.5 overflow-hidden rounded-full" style={{ background: p.track }} role="progressbar" aria-label="Export progress" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
                  <motion.div className="h-full rounded-full" style={{ background: p.on }} animate={{ width: `${progress * 100}%` }} transition={{ duration: 0.12 }} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
        )}

        {/* 2FA */}
        {panel(
          "mfa",
          "Two-step verification",
          mfa ? <span style={{ color: p.green }}>On. You will be asked for a code from your authenticator app.</span> : "Add a second step when you sign in, using an authenticator app.",
          <button type="button" role="switch" aria-checked={mfa} aria-labelledby={`${uid}-mfa`} onClick={() => setMfa((m) => !m)} className={cn("relative h-6 w-11 shrink-0 cursor-pointer rounded-full border-0 transition-colors", focus)} style={{ background: mfa ? p.green : p.chip, ...ring }}>
            <motion.span className="absolute top-0.5 h-5 w-5 rounded-full shadow" style={{ background: mfa ? "var(--surface-1)" : p.faint }} initial={false} animate={{ left: mfa ? 22 : 2 }} transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 600, damping: 34 }} />
          </button>,
          <AnimatePresence initial={false}>
            {mfa && (
              <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden">
                <div className="mt-4 rounded-xl border p-4" style={{ borderColor: p.border, background: p.well }}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="m-0 text-[13px] font-medium">Recovery codes</p>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(CODES.join("\n")).catch(() => {});
                        setCodesCopied(true);
                      }}
                      className={cn("h-7 cursor-pointer rounded-md border bg-transparent px-2.5 text-[12px]", focus)}
                      style={{ borderColor: p.border, color: codesCopied ? p.green : p.text, ...ring }}
                    >
                      {codesCopied ? "✓ Copied" : "Copy all"}
                    </button>
                  </div>
                  <p className="m-0 mt-1 text-[12px]" style={{ color: p.faint }}>
                    Keep them somewhere safe. Each one works once if you lose your phone.
                  </p>
                  <ul className="m-0 mt-3 grid list-none grid-cols-2 gap-1.5 p-0 font-mono text-[12.5px] @[480px]:grid-cols-3">
                    {CODES.map((c, i) => (
                      <motion.li key={c} initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reduce ? 0 : 0.05 * i }} className="rounded-md px-2 py-1.5 text-center" style={{ background: p.chip }}>
                        {c}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
        )}

        {/* Billing email */}
        {panel(
          "email",
          "Billing email",
          <>
            Invoices and receipts go to <span style={{ color: p.text }}>{email}</span>.
            <AnimatePresence>
              {emailSaved && (
                <motion.span initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} className="ml-1.5" style={{ color: p.green }} role="status">
                  Saved
                </motion.span>
              )}
            </AnimatePresence>
          </>,
          !editingEmail ? (
            <button type="button" onClick={() => { setDraft(email); setEditingEmail(true); }} className={cn(btn, "border")} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}>
              Change
            </button>
          ) : null,
          <AnimatePresence initial={false}>
            {editingEmail && (
              <motion.form
                initial={reduce ? false : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduce ? undefined : { height: 0, opacity: 0 }}
                className="overflow-hidden"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!EMAIL.test(draft)) return;
                  setEmail(draft);
                  setEditingEmail(false);
                  setEmailSaved(true);
                  onEmailChange?.(draft);
                }}
              >
                <div className="mt-4 flex flex-col gap-2 @[560px]:flex-row">
                  <label htmlFor={`${uid}-em`} className="sr-only">
                    New billing email
                  </label>
                  <input id={`${uid}-em`} ref={focusSelect} type="email" value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === "Escape" && setEditingEmail(false)} aria-invalid={!EMAIL.test(draft)} className={cn("h-9 min-w-0 flex-1 rounded-lg border px-3 text-[13.5px]", focus)} style={{ borderColor: EMAIL.test(draft) ? p.border : p.red, background: p.input, color: p.text, ...ring }} />
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setEditingEmail(false)} className={cn(btn, "border")} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}>
                      Cancel
                    </button>
                    <button type="submit" disabled={!EMAIL.test(draft) || draft === email} className={cn(btn, "border-0")} style={{ background: p.on, color: p.onText, ...ring }}>
                      Save
                    </button>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>,
        )}

        {/* Transfer */}
        {panel(
          "transfer",
          "Transfer ownership",
          transferStep === 2 ? <span style={{ color: p.green }}>{owner} now owns {workspace}. You are an admin.</span> : `Make someone else the owner of ${workspace}. You will become an admin.`,
          transferStep === 2 ? null : (
            <div className="flex shrink-0 gap-2">
              <label htmlFor={`${uid}-own`} className="sr-only">
                New owner
              </label>
              <select id={`${uid}-own`} value={owner} onChange={(e) => { setOwner(e.target.value); setTransferStep(0); }} className={cn("h-9 cursor-pointer rounded-lg border px-2.5 text-[13px]", focus)} style={{ borderColor: p.border, background: p.input, color: owner ? p.text : p.faint, ...ring }}>
                <option value="">Choose a member</option>
                {members.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <button type="button" disabled={!owner} onClick={() => setTransferStep(1)} className={cn(btn, "border")} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}>
                Transfer
              </button>
            </div>
          ),
          <AnimatePresence initial={false}>
            {transferStep === 1 && (
              <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} className="overflow-hidden" role="alertdialog" aria-labelledby={`${uid}-tw`}>
                <div className="mt-4 flex flex-col gap-3 rounded-xl border p-4 @[560px]:flex-row @[560px]:items-center @[560px]:justify-between" style={{ borderColor: `color-mix(in srgb, ${p.amber} 40%, transparent)`, background: p.well }}>
                  <p id={`${uid}-tw`} className="m-0 flex gap-2 text-[13px]" style={{ color: p.text }}>
                    <span style={{ color: p.amber }} aria-hidden="true">
                      ⚠
                    </span>
                    {owner} will control billing and can remove you. This can only be undone by them.
                  </p>
                  <div className="flex shrink-0 gap-2">
                    <button type="button" ref={focusOnce} onClick={() => setTransferStep(0)} className={cn(btn, "border")} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTransferStep(2);
                        onTransfer?.(owner);
                      }}
                      className={cn(btn, "border-0")}
                      style={{ background: p.amber, color: "var(--foreground)", ...ring }}
                    >
                      Yes, transfer
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
        )}

        {/* Leave */}
        {panel(
          "leave",
          "Leave workspace",
          left ? <span style={{ color: p.text }}>You left {workspace}. Ask an admin to invite you back.</span> : `You lose access to ${workspace} right away. Type LEAVE to confirm.`,
          left ? (
            <button type="button" onClick={() => { setLeft(false); setLeaveText(""); }} className={cn(btn, "border")} style={{ borderColor: p.border, background: "transparent", color: p.text, ...ring }}>
              Undo
            </button>
          ) : (
            <div className="flex shrink-0 gap-2">
              <label htmlFor={`${uid}-lv`} className="sr-only">
                Type LEAVE to confirm
              </label>
              <input id={`${uid}-lv`} value={leaveText} onChange={(e) => setLeaveText(e.target.value)} placeholder="LEAVE" autoComplete="off" className={cn("h-9 w-28 rounded-lg border px-3 font-mono text-[13px]", focus)} style={{ borderColor: p.border, background: p.input, color: p.text, ...ring }} />
              <button
                type="button"
                disabled={leaveText !== "LEAVE"}
                onClick={() => {
                  setLeft(true);
                  onLeave?.();
                }}
                className={cn(btn, "border-0")}
                style={{ background: p.red, color: "var(--surface-1)", ...ring }}
              >
                Leave
              </button>
            </div>
          ),
          undefined,
          true,
        )}
      </div>
    </section>
  );
}

export default ActionPanel;
