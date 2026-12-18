"use client";

/*
 * Public check of a document: type its code or scan its QR code, get a verdict.
 * A valid document is stamped (the rosette lands like a seal and its ink spreads),
 * a refused one shakes once, short and dry: the motion gives the answer before the
 * text is read. Then the record itself, one block per piece of information, in
 * capitals and fixed-width figures to compare by eye with the paper.
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/dahomey/button";
import { cn } from "@/lib/utils";
import { MorphDialog } from "./morph-dialog";
import { SignIcon, SignRosette } from "./sign-icons";

export type VerifyStatus = "valid" | "pending" | "revoked" | "unknown";

export type VerifyField = { label: string; value: string; /** Fixed-width figures (numbers, ids). */ mono?: boolean; /** Bigger: the holder, the title. */ major?: boolean; note?: string; group?: "who" | "what" };

export type VerifyResult = {
  status: VerifyStatus;
  /** Kind of document, e.g. « Attestation de formation ». */
  kind?: string;
  reference?: string;
  issuedAt?: string;
  fields?: VerifyField[];
  /** Overrides the verdict's sentence. */
  message?: string;
};

export type DocumentVerifyProps = {
  /** Looks a code up. Resolve with « unknown » for a code that does not exist. */
  verify: (code: string) => Promise<VerifyResult>;
  /** Issuer shown above the form. */
  issuer?: string;
  defaultCode?: string;
  /** Offer QR scanning with the camera where the browser can read QR codes. */
  scan?: boolean;
  /** Reads a code out of a scanned value (a URL with ?code=… by default). */
  parseScan?: (raw: string) => string;
  className?: string;
};

const VERDICT: Record<VerifyStatus, { title: string; text: string; tone: string }> = {
  valid: { title: "Document authentique", text: "Ce document a bien été émis et n'a pas été modifié depuis.", tone: "var(--primary)" },
  pending: { title: "Document en cours de signature", text: "Ce document existe, mais toutes les signatures ne sont pas encore réunies.", tone: "var(--brand-2, var(--primary))" },
  revoked: { title: "Document annulé", text: "Ce document a été émis puis annulé. Il ne vaut plus.", tone: "var(--destructive)" },
  unknown: { title: "Code inconnu", text: "Aucun document ne porte ce code. Vérifiez la saisie, lettre par lettre.", tone: "var(--destructive)" },
};

const defaultParse = (raw: string) => {
  try {
    const url = new URL(raw);
    return url.searchParams.get("code") ?? url.pathname.split("/").filter(Boolean).at(-1) ?? raw;
  } catch {
    return raw;
  }
};

export const normalizeCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9-]/g, "");

export function DocumentVerify({ verify, issuer, defaultCode = "", scan = true, parseScan = defaultParse, className }: DocumentVerifyProps) {
  const reduce = useReducedMotion();
  const [code, setCode] = React.useState(defaultCode);
  const [result, setResult] = React.useState<(VerifyResult & { code: string; run: number }) | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [canScan, setCanScan] = React.useState(false);
  const [scanning, setScanning] = React.useState(false);
  const scanRef = React.useRef<HTMLButtonElement>(null);
  const inputId = React.useId();
  const run = React.useRef(0);

  React.useEffect(() => {
    setCanScan(scan && "BarcodeDetector" in window && Boolean(navigator.mediaDevices?.getUserMedia)); // eslint-disable-line react-hooks/set-state-in-effect -- browser capability, known only after hydration
  }, [scan]);

  const check = async (raw: string) => {
    const c = normalizeCode(raw);
    if (!c) return;
    setCode(c);
    setBusy(true);
    try {
      const r = await verify(c);
      run.current += 1;
      setResult({ ...r, code: c, run: run.current });
    } catch {
      run.current += 1;
      setResult({ status: "unknown", message: "La vérification n'a pas pu aboutir. Réessayez dans un instant.", code: c, run: run.current });
    } finally {
      setBusy(false);
    }
  };

  const verdict = result ? VERDICT[result.status] : null;
  const good = result?.status === "valid";

  return (
    <div data-slot="document-verify" className={cn("grid gap-4", className)}>
      <form
        className="grid gap-2 rounded-xl bg-surface-1 p-4 sm:p-5"
        onSubmit={(e) => {
          e.preventDefault();
          void check(code);
        }}
      >
        {issuer && <p className="text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{issuer}</p>}
        <label htmlFor={inputId} className="text-[15px] font-semibold tracking-[-0.01em]">
          Vérifier un document
        </label>
        <p className="text-[13px] text-muted-foreground">Saisissez le code imprimé sous le QR code, ou scannez-le.</p>
        <div className="mt-1 flex flex-wrap gap-2">
          <input
            id={inputId}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="ATT-2026-0412"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            data-testid="verify-input"
            className="h-10 min-w-0 flex-1 basis-56 rounded-md bg-input/70 px-3 font-mono text-[14px] tracking-[0.08em] text-foreground outline-none placeholder:text-muted-foreground hover:bg-input focus-visible:inset-ring-1 focus-visible:inset-ring-ring"
          />
          <Button type="submit" loading={busy} disabled={!normalizeCode(code)} data-testid="verify-submit">
            Vérifier
          </Button>
          {canScan && (
            <Button ref={scanRef} type="button" variant="soft" onClick={() => setScanning(true)}>
              <SignIcon name="scan" />
              Scanner
            </Button>
          )}
        </div>
      </form>

      <div aria-live="polite" className="grid gap-3">
        <AnimatePresence mode="wait" initial={false}>
          {result && verdict && (
            <motion.div key={result.run} className="grid gap-3" initial={reduce ? false : { opacity: 0, y: 10, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ type: "spring", stiffness: 380, damping: 26 }}>
              <div
                data-testid="verify-verdict"
                data-status={result.status}
                className="flex items-center gap-4 rounded-xl p-4 sm:p-5"
                style={{ background: `color-mix(in srgb, ${verdict.tone} 11%, var(--surface-1))` }}
              >
                <Seal good={good} tone={verdict.tone} reduce={Boolean(reduce)} />
                <div className="min-w-0">
                  <p className="text-[16px] font-semibold tracking-[-0.01em]" style={{ color: `color-mix(in srgb, ${verdict.tone} 62%, var(--foreground))` }}>
                    {verdict.title}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-snug text-muted-foreground">{result.message ?? verdict.text}</p>
                </div>
              </div>

              {result.status !== "unknown" && (result.fields?.length || result.reference) && (
                <motion.article
                  className="overflow-hidden rounded-xl bg-surface-1"
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 26, delay: reduce ? 0 : 0.1 }}
                  aria-label="Extrait du registre"
                >
                  <header className="flex items-center gap-3 bg-surface-2 px-4 py-3.5 sm:px-5">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface-1 text-muted-foreground">
                      <SignIcon name="shield" />
                    </span>
                    <div className="min-w-0">
                      {result.kind && <p className="text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{result.kind}</p>}
                      <p className="font-mono text-[16px] tracking-[0.06em] break-all">{result.reference ?? result.code}</p>
                      {result.issuedAt && <p className="text-[12px] text-muted-foreground">Émis le {result.issuedAt}</p>}
                    </div>
                  </header>
                  <dl className="grid gap-1.5 p-3 sm:p-4">
                    {(result.fields ?? []).map((f, i) => (
                      <React.Fragment key={`${f.label}-${i}`}>
                        {f.group && f.group !== result.fields?.[i - 1]?.group && (
                          <p className="mt-2 px-1 text-[10.5px] font-semibold tracking-[0.14em] text-muted-foreground uppercase first:mt-0">{f.group === "who" ? "Titulaire" : "Objet"}</p>
                        )}
                        <motion.div
                          className="grid gap-0.5 rounded-lg bg-surface-2 px-3.5 py-2.5"
                          initial={reduce ? false : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: reduce ? 0 : 0.18 + i * 0.04, duration: 0.25 }}
                        >
                          <dt className="text-[10.5px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">{f.label}</dt>
                          <dd className={cn("break-words", f.mono ? "font-mono text-[14px] tracking-[0.06em] tabular-nums" : "text-[14px] font-semibold tracking-[0.015em] uppercase", f.major && "text-[17px] leading-snug")}>{f.value}</dd>
                          {f.note && <dd className="text-[12px] text-muted-foreground">{f.note}</dd>}
                        </motion.div>
                      </React.Fragment>
                    ))}
                  </dl>
                </motion.article>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {canScan && <Scanner open={scanning} onOpenChange={setScanning} originRef={scanRef} onCode={(raw) => void check(parseScan(raw))} />}
    </div>
  );
}

/** The seal: lands like a stamp when valid, shakes when refused. */
function Seal({ good, tone, reduce }: { good: boolean; tone: string; reduce: boolean }) {
  return (
    <span className="relative grid size-14 shrink-0 place-items-center" style={{ color: tone }}>
      {good && !reduce && (
        <motion.span aria-hidden="true" className="absolute inset-0 rounded-full border-2" style={{ borderColor: tone }} initial={{ scale: 0.72, opacity: 0.55 }} animate={{ scale: 1.5, opacity: 0 }} transition={{ duration: 0.8, delay: 0.32, ease: "easeOut" }} />
      )}
      <motion.span
        className="grid size-14 place-items-center"
        initial={reduce ? false : good ? { scale: 0.35, rotate: -18, opacity: 0 } : { x: 0 }}
        animate={good ? { scale: [0.35, 1.14, 1], rotate: [-18, 5, 0], opacity: [0, 1, 1] } : reduce ? {} : { x: [0, -6, 6, -4, 4, -2, 2, 0] }}
        transition={good ? { duration: 0.5, delay: 0.12, ease: [0.34, 1.6, 0.64, 1], times: [0, 0.55, 1] } : { duration: 0.5, delay: 0.1 }}
      >
        {good ? (
          <SignRosette size={56} label="Valide" style={{ "--dh-sr-fill": tone } as React.CSSProperties} />
        ) : (
          <span className="grid size-14 place-items-center rounded-full" style={{ background: `color-mix(in srgb, ${tone} 18%, transparent)` }} role="img" aria-label="Refusé">
            <SignIcon name="close" className="size-6" strokeWidth={2.2} />
          </span>
        )}
      </motion.span>
    </span>
  );
}

type Detector = { detect: (source: CanvasImageSource) => Promise<{ rawValue: string }[]> };

/** Camera scanner, where the browser has BarcodeDetector. */
function Scanner({ open, onOpenChange, originRef, onCode }: { open: boolean; onOpenChange: (o: boolean) => void; originRef: React.RefObject<HTMLElement | null>; onCode: (raw: string) => void }) {
  const video = React.useRef<HTMLVideoElement>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    let stream: MediaStream | null = null;
    let frame = 0;
    let alive = true;
    setError(null); // eslint-disable-line react-hooks/set-state-in-effect -- a new scan starts without the last error
    const Ctor = (window as unknown as { BarcodeDetector: new (o: { formats: string[] }) => Detector }).BarcodeDetector;
    const detector = new Ctor({ formats: ["qr_code"] });
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "environment" } })
      .then(async (s) => {
        stream = s;
        if (!alive || !video.current) return;
        video.current.srcObject = s;
        await video.current.play();
        const tick = async () => {
          if (!alive || !video.current) return;
          const found = await detector.detect(video.current).catch(() => []);
          if (found[0]?.rawValue) {
            onCode(found[0].rawValue);
            onOpenChange(false);
            return;
          }
          frame = requestAnimationFrame(tick);
        };
        tick();
      })
      .catch(() => setError("La caméra n'est pas accessible. Saisissez le code à la main."));
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [open, onCode, onOpenChange]);

  return (
    <MorphDialog open={open} onOpenChange={onOpenChange} originRef={originRef} title="Scanner le QR code" description="Placez le QR code dans le cadre.">
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-black">
        <video ref={video} className="size-full object-cover" muted playsInline />
        <span aria-hidden="true" className="absolute inset-[18%] rounded-2xl ring-2 ring-white/80" />
        {error && <p role="alert" className="absolute inset-x-4 bottom-4 rounded-md bg-black/70 p-2 text-center text-[13px] text-white">{error}</p>}
      </div>
    </MorphDialog>
  );
}
