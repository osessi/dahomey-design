"use client";

/*
 * The recipient's side: the document with their fields, a guide that takes them
 * from one field to the next, a count of what is left, and a Finish button that
 * only wakes up when every required field is filled. The first signature opens
 * the pad (it grows out of the field); once adopted, the next fields sign in one
 * click, like on paper.
 */

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/dahomey/button";
import { cn } from "@/lib/utils";
import { FieldFace, fieldColors } from "./field-face";
import { PdfViewer, type PdfSource, type PdfViewerHandle } from "./pdf-viewer";
import { formatSignDate, initialsOf, inkOn, isFilled, isRequired, isSignatureValue, recipientTone, signingProgress, type FieldValue, type Recipient, type SignatureValue, type SignField } from "./sign-core";
import { SignRosette } from "./sign-icons";
import { SignatureDialog, SignatureImage, type SignatureFont } from "./signature-pad";

export type SigningFlowProps = {
  src: PdfSource | null | undefined;
  name?: string;
  /** Every field of the document; only the recipient's own are editable. */
  fields: SignField[];
  /** Everyone, to colour the fields and show what others have already filled. */
  recipients: Recipient[];
  recipientId: string;
  values: Record<string, FieldValue | undefined>;
  onValuesChange: (values: Record<string, FieldValue | undefined>) => void;
  /** Called when the recipient presses Finish with every required field filled. */
  onComplete: (values: Record<string, FieldValue | undefined>) => void;
  onDecline?: () => void;
  /** Today's date for date fields (defaults to now). */
  today?: Date;
  fonts?: SignatureFont[];
  workerSrc?: string;
  className?: string;
  viewportClassName?: string;
};

export function SigningFlow({ src, name, fields, recipients, recipientId, values, onValuesChange, onComplete, onDecline, today, fonts, workerSrc, className, viewportClassName }: SigningFlowProps) {
  const reduce = useReducedMotion();
  const viewer = React.useRef<PdfViewerHandle>(null);
  const fieldEls = React.useRef(new Map<string, HTMLElement>());
  const [current, setCurrent] = React.useState<string | null>(null);
  const [started, setStarted] = React.useState(false);
  const [dialog, setDialog] = React.useState<{ field: SignField } | null>(null);
  const originRef = React.useRef<HTMLElement | null>(null);
  const adopted = React.useRef<{ signature?: SignatureValue; initials?: SignatureValue }>({});
  const [announce, setAnnounce] = React.useState("");

  const me = recipients.find((r) => r.id === recipientId);
  const tone = recipientTone(Math.max(0, recipients.findIndex((r) => r.id === recipientId)));
  const progress = signingProgress(fields, values, recipientId, current ?? undefined);
  const valuesRef = React.useRef(values);
  React.useLayoutEffect(() => {
    valuesRef.current = values;
  }, [values]);

  const setValue = (field: SignField, value: FieldValue | undefined) => {
    const next = { ...valuesRef.current, [field.id]: value };
    onValuesChange(next);
    const after = signingProgress(fields, next, recipientId, field.id);
    if (isFilled(field, value)) setAnnounce(after.remaining ? `Champ rempli. ${after.remaining} restant${after.remaining > 1 ? "s" : ""}.` : "Tous les champs obligatoires sont remplis. Vous pouvez terminer.");
  };

  const goTo = (field: SignField | null) => {
    if (!field) return;
    setStarted(true);
    setCurrent(field.id);
    viewer.current?.scrollToRect(field.page, field.rect, reduce ? "auto" : "smooth");
    window.setTimeout(() => fieldEls.current.get(field.id)?.focus({ preventScroll: true }), reduce ? 0 : 380);
  };

  const fillSignature = (field: SignField, el: HTMLElement) => {
    const kind = field.kind === "initials" ? "initials" : "signature";
    const saved = adopted.current[kind];
    if (saved && !isSignatureValue(valuesRef.current[field.id])) {
      setValue(field, saved);
      return;
    }
    originRef.current = el;
    setDialog({ field });
  };

  const activate = (field: SignField, el: HTMLElement) => {
    setCurrent(field.id);
    setStarted(true);
    if (field.kind === "signature" || field.kind === "initials") fillSignature(field, el);
    else if (field.kind === "date") setValue(field, isFilled(field, values[field.id]) ? undefined : formatSignDate(today ?? new Date()));
    else if (field.kind === "checkbox") setValue(field, values[field.id] === true ? false : true);
  };

  const finish = () => {
    if (progress.complete) onComplete(valuesRef.current);
  };

  const ratio = progress.required ? progress.done / progress.required : 1;

  return (
    <div data-slot="signing-flow" className={cn("grid gap-2", className)} style={fieldColors(tone)}>
      <div className="z-10 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-surface-1 px-3 py-2.5 max-sm:sticky max-sm:bottom-3 max-sm:order-last sm:px-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-white" style={{ background: tone, ...inkOn(tone) }}>
            {initialsOf(me?.name ?? "?")}
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium">{me?.name}</p>
            <p className="text-[12px] text-muted-foreground" data-testid="signing-remaining">
              {progress.complete ? "Prêt à terminer" : `${progress.remaining} champ${progress.remaining > 1 ? "s" : ""} à remplir sur ${progress.required}`}
            </p>
          </div>
        </div>
        <div className="order-last h-1 w-full overflow-hidden rounded-full bg-surface-3 sm:order-none sm:w-40" role="progressbar" aria-label="Champs remplis" aria-valuemin={0} aria-valuemax={progress.required} aria-valuenow={progress.done}>
          <motion.div className="h-full rounded-full bg-(--field-tone)" initial={false} animate={{ width: `${ratio * 100}%` }} transition={{ duration: reduce ? 0 : 0.35, ease: [0.2, 0, 0, 1] }} />
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          {onDecline && (
            <Button variant="ghost" size="sm" onClick={onDecline} className="text-muted-foreground">
              Refuser
            </Button>
          )}
          {!progress.complete && (
            <Button variant={started ? "soft" : "primary"} size="sm" onClick={() => goTo(progress.next)} data-testid="signing-next">
              {started ? "Champ suivant" : "Commencer"}
            </Button>
          )}
          <Button size="sm" disabled={!progress.complete} onClick={finish} data-testid="signing-finish" variant={progress.complete ? "primary" : "soft"}>
            {progress.complete && <SignRosette size={16} animate style={{ "--dh-sr-fill": "var(--primary-foreground)", "--dh-sr-ink": "var(--primary)" } as React.CSSProperties} />}
            Terminer
          </Button>
        </div>
      </div>

      <PdfViewer
        ref={viewer}
        src={src}
        name={name}
        workerSrc={workerSrc}
        viewportClassName={viewportClassName}
        renderOverlay={({ page, width, height }) => (
          <div className="absolute inset-0">
            {fields
              .filter((f) => f.page === page.index)
              .map((f) => {
                const mine = f.recipientId === recipientId;
                const owner = recipients.findIndex((r) => r.id === f.recipientId);
                const style = { left: f.rect.x * width, top: f.rect.y * height, width: f.rect.width * width, height: f.rect.height * height };
                if (!mine) return <OtherField key={f.id} field={f} value={values[f.id]} tone={recipientTone(Math.max(0, owner))} ownerName={recipients[owner]?.name ?? ""} style={style} />;
                return (
                  <MyField
                    key={f.id}
                    field={f}
                    value={values[f.id]}
                    style={style}
                    isCurrent={started && current === f.id}
                    isNext={started && progress.next?.id === f.id && current !== f.id}
                    reduce={Boolean(reduce)}
                    register={(el) => {
                      if (el) fieldEls.current.set(f.id, el);
                      else fieldEls.current.delete(f.id);
                    }}
                    onActivate={(el) => activate(f, el)}
                    onText={(text) => setValue(f, text)}
                    onFocus={() => setCurrent(f.id)}
                  />
                );
              })}
          </div>
        )}
      />

      <SignatureDialog
        open={dialog !== null}
        onOpenChange={(open) => !open && setDialog(null)}
        originRef={originRef}
        kind={dialog?.field.kind === "initials" ? "initials" : "signature"}
        defaultName={me?.name}
        fonts={fonts}
        onAdopt={(v) => {
          const field = dialog?.field;
          if (!field) return;
          adopted.current[field.kind === "initials" ? "initials" : "signature"] = v;
          setValue(field, v);
        }}
      />
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

type MyFieldProps = {
  field: SignField;
  value: FieldValue | undefined;
  style: React.CSSProperties;
  isCurrent: boolean;
  isNext: boolean;
  reduce: boolean;
  register: (el: HTMLElement | null) => void;
  onActivate: (el: HTMLElement) => void;
  onText: (text: string) => void;
  onFocus: () => void;
};

function MyField({ field, value, style, isCurrent, isNext, reduce, register, onActivate, onText, onFocus }: MyFieldProps) {
  const filled = isFilled(field, value);
  const h = Number(style.height);
  const flag = (isCurrent || isNext) && !filled;
  const label = `${field.label || { signature: "Signature", initials: "Initiales", date: "Date", text: "Texte", checkbox: "Case à cocher" }[field.kind]}${isRequired(field) ? ", obligatoire" : ", facultatif"}${filled ? ", rempli" : ""}`;

  const ring = cn(
    "absolute rounded-[4px] outline-none transition-[background-color,box-shadow] duration-200 motion-reduce:transition-none",
    filled ? "bg-transparent hover:bg-(--field-fill) focus-visible:ring-2 focus-visible:ring-(--field-tone)" : "bg-(--field-fill) ring-1 ring-(--field-edge) hover:bg-(--field-fill-strong) focus-visible:ring-2 focus-visible:ring-(--field-tone)",
    isCurrent && !filled && "ring-2 ring-(--field-tone)",
  );

  const flagEl = flag && (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-[calc(100%+6px)] flex -translate-y-1/2 items-center gap-1 rounded-[4px] bg-(--field-tone) py-1 pr-1.5 pl-2 text-[10.5px] font-semibold whitespace-nowrap text-white"
      style={inkOn("var(--field-tone)")}
      initial={reduce ? false : { opacity: 0, x: -6 }}
      animate={reduce ? undefined : { opacity: 1, x: [0, -3, 0] }}
      transition={reduce ? undefined : { x: { duration: 1.4, repeat: Infinity, ease: "easeInOut" }, opacity: { duration: 0.2 } }}
    >
      {isCurrent ? "Ici" : "Suivant"}
      <svg viewBox="0 0 12 12" className="size-2.5" fill="currentColor">
        <path d="M3 1.5 9 6l-6 4.5z" />
      </svg>
    </motion.span>
  );

  if (field.kind === "text") {
    return (
      <div className="absolute" style={style}>
        {flagEl}
        <input
          ref={register}
          aria-label={label}
          data-testid="sign-field"
          data-kind={field.kind}
          data-filled={filled || undefined}
          value={typeof value === "string" ? value : ""}
          placeholder={field.label || "Texte"}
          onChange={(e) => onText(e.target.value)}
          onFocus={onFocus}
          className={cn(ring, "inset-0 size-full px-1.5 text-[#16181d] placeholder:text-(--field-ink) placeholder:opacity-80")}
          style={{ fontSize: Math.max(10, Math.min(15, h * 0.55)) }}
        />
      </div>
    );
  }

  return (
    <div className="absolute" style={style}>
      {flagEl}
      <button
        ref={register}
        type="button"
        aria-label={label}
        role={field.kind === "checkbox" ? "checkbox" : undefined}
        aria-checked={field.kind === "checkbox" ? value === true : undefined}
        data-testid="sign-field"
        data-kind={field.kind}
        data-filled={filled || undefined}
        onClick={(e) => onActivate(e.currentTarget)}
        onFocus={onFocus}
        className={cn(ring, "inset-0 grid size-full cursor-pointer place-items-center overflow-hidden")}
      >
        {filled && isSignatureValue(value) ? (
          <motion.span className="flex size-full items-center justify-center p-0.5" initial={reduce ? false : { opacity: 0, scale: 1.12, rotate: -3 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 22 }}>
            <SignatureImage value={value} alt="" />
          </motion.span>
        ) : filled && field.kind === "date" ? (
          <span className="w-full truncate px-1.5 text-left text-[#16181d]" style={{ fontSize: Math.max(10, Math.min(15, h * 0.55)) }}>
            {String(value)}
          </span>
        ) : field.kind === "checkbox" ? (
          <span className="grid size-[78%] place-items-center rounded-[3px] bg-white ring-1 ring-(--field-edge)">
            {value === true && (
              <svg viewBox="0 0 24 24" className="size-[85%]" fill="#16181d">
                <path d="M4.5 12.8 9.4 17.6 19.6 6.6 18 5 9.4 14.4 6.1 11.2Z" />
              </svg>
            )}
          </span>
        ) : (
          <FieldFace kind={field.kind} label={field.kind === "signature" ? "Signer" : field.kind === "initials" ? "Parapher" : "Dater"} compact={Number(style.width) < 64} />
        )}
      </button>
    </div>
  );
}

function OtherField({ field, value, tone, ownerName, style }: { field: SignField; value: FieldValue | undefined; tone: string; ownerName: string; style: React.CSSProperties }) {
  const filled = isFilled(field, value);
  const h = Number(style.height);
  return (
    <div aria-hidden={!filled} className="pointer-events-none absolute flex items-center justify-center overflow-hidden rounded-[4px]" style={{ ...style, ...fieldColors(tone) }}>
      {filled ? (
        isSignatureValue(value) ? (
          <SignatureImage value={value} alt={`Signature de ${ownerName}`} />
        ) : field.kind === "checkbox" ? (
          <svg viewBox="0 0 24 24" className="size-[70%]" fill="#16181d" aria-label="Coché" role="img">
            <path d="M4.5 12.8 9.4 17.6 19.6 6.6 18 5 9.4 14.4 6.1 11.2Z" />
          </svg>
        ) : (
          <span className="w-full truncate px-1.5 text-[#16181d]" style={{ fontSize: Math.max(10, Math.min(15, h * 0.55)) }}>
            {String(value)}
          </span>
        )
      ) : (
        <span className="grid size-full place-items-center bg-(--field-fill) opacity-70">
          <span className="truncate px-1 text-[10px] font-medium text-(--field-ink)">{initialsOf(ownerName)}</span>
        </span>
      )}
    </div>
  );
}
