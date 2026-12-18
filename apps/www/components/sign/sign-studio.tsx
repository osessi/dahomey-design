"use client";

/*
 * The whole family at work: open a PDF (the sample or your own), say who signs,
 * place the fields, sign as each recipient in turn, then follow the envelope and
 * download the signed PDF with its certificate. Everything stays in the browser.
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { applyEvent, activeRecipients, createEnvelope, type Envelope } from "@/registry/dahomey/ui/sign/envelope-machine";
import { EnvelopeStatus } from "@/registry/dahomey/ui/sign/envelope-status";
import { PdfFieldEditor } from "@/registry/dahomey/ui/sign/pdf-field-editor";
import { RecipientsEditor, validateRecipients } from "@/registry/dahomey/ui/sign/recipients-editor";
import { downloadPdf, initialsOf, inkOn, recipientTone, uid, type FieldValue, type Recipient, type SignField } from "@/registry/dahomey/ui/sign/sign-core";
import { SignIcon, SignRosette } from "@/registry/dahomey/ui/sign/sign-icons";
import { SigningFlow } from "@/registry/dahomey/ui/sign/signing-flow";
import { stampPdf } from "@/registry/dahomey/ui/sign/stamp-pdf";
import { Button } from "@/registry/dahomey/ui/button";
import { cn } from "@/lib/utils";

const SAMPLE = { url: "/signature/accord-de-prestation.pdf", name: "accord-de-prestation.pdf" };
const MAX_BYTES = 15 * 1024 * 1024;

const STEPS = [
  { id: "document", label: "Document" },
  { id: "recipients", label: "Destinataires" },
  { id: "fields", label: "Champs" },
  { id: "sign", label: "Signature" },
  { id: "done", label: "Suivi" },
] as const;
type Step = (typeof STEPS)[number]["id"];

const DEFAULT_RECIPIENTS: Recipient[] = [
  { id: "awa", name: "Awa Dossou", email: "awa@atelier-lagune.example", role: "signer" },
  { id: "koffi", name: "Koffi Mensah", email: "koffi@studio-nord.example", role: "signer" },
];

/** On the sample, the two signature blocks of page 2 are already placed; one initials box is left to the visitor. */
const SAMPLE_FIELDS: SignField[] = [
  { id: "s-awa", kind: "signature", page: 1, rect: { x: 0.1075, y: 0.576, width: 0.336, height: 0.064 }, recipientId: "awa" },
  { id: "d-awa", kind: "date", page: 1, rect: { x: 0.158, y: 0.511, width: 0.282, height: 0.026 }, recipientId: "awa" },
  { id: "s-koffi", kind: "signature", page: 1, rect: { x: 0.5275, y: 0.576, width: 0.336, height: 0.064 }, recipientId: "koffi" },
  { id: "d-koffi", kind: "date", page: 1, rect: { x: 0.578, y: 0.511, width: 0.282, height: 0.026 }, recipientId: "koffi" },
];

const now = () => new Date().toISOString();

/** The recipient whose turn it is opens the document (here, as soon as it is their turn). */
function openTurn(env: Envelope): Envelope {
  const turn = activeRecipients(env).find((r) => (r.role === "signer" || r.role === "approver") && r.state === "sent");
  return turn ? applyEvent(env, { type: "VIEW", recipientId: turn.id, at: now() }) : env;
}

export function SignStudio() {
  const reduce = useReducedMotion();
  const [step, setStep] = React.useState<Step>("document");
  const [doc, setDoc] = React.useState<{ bytes: Uint8Array; name: string } | null>(null);
  const [docError, setDocError] = React.useState<string | null>(null);
  const [recipients, setRecipients] = React.useState<Recipient[]>(DEFAULT_RECIPIENTS);
  const [sequential, setSequential] = React.useState(true);
  const [fields, setFields] = React.useState<SignField[]>([]);
  const [values, setValues] = React.useState<Record<string, FieldValue | undefined>>({});
  const [envelope, setEnvelope] = React.useState<Envelope | null>(null);
  const [busy, setBusy] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const top = React.useRef<HTMLDivElement>(null);

  const signers = recipients.filter((r) => r.role === "signer" || r.role === "approver");
  const recipientErrors = validateRecipients(recipients);
  const unplaced = signers.filter((r) => !fields.some((f) => f.recipientId === r.id && (f.kind === "signature" || f.kind === "initials")));
  const index = STEPS.findIndex((s) => s.id === step);

  const go = (next: Step) => {
    setStep(next);
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }));
  };

  const loadSample = async () => {
    setDocError(null);
    const bytes = new Uint8Array(await (await fetch(SAMPLE.url)).arrayBuffer());
    setDoc({ bytes, name: SAMPLE.name });
    setFields(SAMPLE_FIELDS.filter((f) => recipients.some((r) => r.id === f.recipientId)));
  };

  const loadFile = async (file: File | undefined) => {
    setDocError(null);
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return setDocError("Choisissez un fichier PDF.");
    if (file.size > MAX_BYTES) return setDocError("Le fichier dépasse 15 Mo.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return setDocError("Ce fichier n'est pas un PDF lisible.");
    setDoc({ bytes, name: file.name });
    setFields([]);
  };

  const send = () => {
    const env = createEnvelope({ id: uid("ENV").replace("_", "-").toUpperCase(), title: doc?.name.replace(/\.pdf$/i, "") ?? "Document", recipients, sequential, createdAt: now() });
    setEnvelope(openTurn(applyEvent(env, { type: "SEND", at: now() })));
    setValues({});
    go("sign");
  };

  const turn = envelope ? activeRecipients(envelope).find((r) => r.role === "signer" || r.role === "approver") : undefined;


  const signed = (recipientId: string) => {
    if (!envelope) return;
    const next = openTurn(applyEvent(envelope, { type: "SIGN", recipientId, at: now() }));
    setEnvelope(next);
    if (next.state === "completed") go("done");
  };

  const download = async () => {
    if (!doc || !envelope) return;
    setBusy(true);
    try {
      const bytes = await stampPdf(doc.bytes, fields, values, {
        certificate: {
          title: envelope.title,
          envelopeId: envelope.id,
          completedAt: envelope.completedAt,
          entries: envelope.recipients.map((r) => ({ recipient: r, sentAt: r.sentAt, viewedAt: r.viewedAt, signedAt: r.signedAt })),
        },
        meta: { title: `${envelope.title} (signé)` },
      });
      downloadPdf(bytes, doc.name.replace(/\.pdf$/i, "") + "-signe.pdf");
    } finally {
      setBusy(false);
    }
  };

  const restart = () => {
    setEnvelope(null);
    setValues({});
    setFields(doc?.name === SAMPLE.name ? SAMPLE_FIELDS : []);
    go("document");
  };

  const canEnter = (s: Step): boolean => {
    if (s === "document") return !envelope;
    if (s === "recipients" || s === "fields") return Boolean(doc) && !envelope;
    if (s === "sign") return Boolean(envelope && envelope.state === "pending");
    return Boolean(envelope && envelope.state === "completed");
  };

  return (
    <div ref={top} data-testid="sign-studio" className="grid scroll-mt-24 gap-3">
      <ol className="flex gap-1 overflow-x-auto rounded-xl bg-surface-1 p-1 [scrollbar-width:none]" aria-label="Étapes">
        {STEPS.map((s, i) => {
          const done = i < index;
          return (
            <li key={s.id} className="min-w-0 flex-1">
              <button
                type="button"
                disabled={!canEnter(s.id) || s.id === step}
                onClick={() => go(s.id)}
                aria-current={s.id === step ? "step" : undefined}
                data-testid={`studio-step-${s.id}`}
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg px-2 text-[13px] font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:enabled:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default aria-[current=step]:bg-surface-2 aria-[current=step]:text-foreground"
              >
                <span className={cn("grid size-5 shrink-0 place-items-center rounded-full font-mono text-[10.5px] tabular-nums", s.id === step ? "bg-primary text-primary-foreground" : done ? "bg-surface-3 text-foreground" : "bg-surface-2")}>
                  {i + 1}
                </span>
                <span className="max-sm:sr-only">{s.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}>
          {step === "document" && (
            <Panel title="Le document" sub="Le document d'exemple, ou votre propre PDF : il ne quitte pas votre navigateur.">
              <div
                className="grid min-h-[260px] place-items-center rounded-xl bg-surface-2 p-6 text-center"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  void loadFile(e.dataTransfer.files[0]);
                }}
              >
                {doc ? (
                  <div className="grid justify-items-center gap-2">
                    <span className="grid size-12 place-items-center rounded-xl bg-surface-1">
                      <SignIcon name="file" className="size-5" />
                    </span>
                    <p className="text-[14px] font-medium" data-testid="studio-doc-name">
                      {doc.name}
                    </p>
                    <p className="text-[12px] text-muted-foreground">{Math.max(1, Math.round(doc.bytes.byteLength / 1024))} Ko</p>
                    <div className="mt-2 flex gap-2">
                      <Button variant="soft" size="sm" onClick={() => fileRef.current?.click()}>
                        Changer de fichier
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid justify-items-center gap-2">
                    <SignIcon name="upload" className="size-6 text-muted-foreground" />
                    <p className="text-[14px] font-medium">Déposez un PDF ici</p>
                    <p className="text-[12px] text-muted-foreground">15 Mo au plus</p>
                    <div className="mt-2 flex flex-wrap justify-center gap-2">
                      <Button size="sm" onClick={() => void loadSample()} data-testid="studio-sample">
                        Utiliser le document d&apos;exemple
                      </Button>
                      <Button variant="soft" size="sm" onClick={() => fileRef.current?.click()}>
                        Choisir un fichier
                      </Button>
                    </div>
                  </div>
                )}
                <input ref={fileRef} type="file" accept="application/pdf,.pdf" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void loadFile(e.target.files?.[0])} data-testid="studio-file" />
              </div>
              {docError && (
                <p role="alert" className="mt-2 text-[13px] text-[color-mix(in_srgb,var(--destructive)_70%,var(--foreground))]">
                  {docError}
                </p>
              )}
              <Footer next={{ label: "Destinataires", disabled: !doc, onClick: () => go("recipients") }} />
            </Panel>
          )}

          {step === "recipients" && (
            <Panel title="Les destinataires" sub="Qui signe, qui approuve, qui reçoit une copie, et dans quel ordre.">
              <RecipientsEditor recipients={recipients} onChange={setRecipients} sequential={sequential} onSequentialChange={setSequential} />
              <Footer
                back={() => go("document")}
                hint={Object.keys(recipientErrors).length ? "Complétez les noms et adresses." : signers.length === 0 ? "Il faut au moins un signataire." : undefined}
                next={{
                  label: "Placer les champs",
                  disabled: Object.keys(recipientErrors).length > 0 || signers.length === 0,
                  onClick: () => {
                    setFields((fs) => fs.filter((f) => signers.some((s) => s.id === f.recipientId)));
                    go("fields");
                  },
                }}
              />
            </Panel>
          )}

          {step === "fields" && doc && (
            <Panel title="Les champs" sub="Glissez les champs sur le document, pour chaque destinataire. Ajoutez au moins une signature par signataire.">
              <PdfFieldEditor src={doc.bytes} name={doc.name} recipients={recipients} fields={fields} onFieldsChange={setFields} viewportClassName="h-[min(640px,70dvh)]" />
              <Footer
                back={() => go("recipients")}
                hint={unplaced.length ? `Signature à placer pour ${unplaced.map((r) => r.name).join(" et ")}.` : `${fields.length} champ${fields.length > 1 ? "s" : ""} prêts.`}
                next={{ label: "Envoyer pour signature", disabled: unplaced.length > 0, onClick: send }}
              />
            </Panel>
          )}

          {step === "sign" && doc && envelope && turn && (
            <Panel
              title={`Au tour de ${turn.name}`}
              sub={sequential ? "Dans l'ordre de signature, chacun signe à son tour. Ici, vous jouez chaque destinataire." : "Vous jouez chaque destinataire, l'un après l'autre."}
              aside={<Turns envelope={envelope} recipients={recipients} current={turn.id} />}
            >
              <SigningFlow
                key={turn.id}
                src={doc.bytes}
                name={doc.name}
                fields={fields}
                recipients={recipients}
                recipientId={turn.id}
                values={values}
                onValuesChange={setValues}
                onComplete={() => signed(turn.id)}
                viewportClassName="h-[min(640px,70dvh)]"
              />
            </Panel>
          )}

          {step === "done" && envelope && (
            <Panel title="Document signé" sub="Toutes les signatures sont réunies. Le PDF signé porte une page de certificat avec l'empreinte du document d'origine.">
              <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
                <EnvelopeStatus envelope={envelope} />
                <div className="grid content-start justify-items-center gap-3 rounded-xl bg-surface-1 p-6 text-center">
                  <SignRosette size={48} animate={!reduce} label="Signé" />
                  <p className="text-[15px] font-semibold">{envelope.title}</p>
                  <Button onClick={() => void download()} loading={busy} data-testid="studio-download">
                    <SignIcon name="download" />
                    Télécharger le PDF signé
                  </Button>
                  <Button variant="ghost" size="sm" onClick={restart} className="text-muted-foreground">
                    Recommencer
                  </Button>
                </div>
              </div>
            </Panel>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Panel({ title, sub, aside, children }: { title: string; sub: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="grid gap-3" aria-label={title}>
      <div className="flex flex-wrap items-end justify-between gap-3 px-1">
        <div className="min-w-0">
          <h3 className="text-[16px] font-semibold tracking-[-0.01em]" data-testid="studio-title">
            {title}
          </h3>
          <p className="text-[13px] text-muted-foreground">{sub}</p>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Footer({ back, next, hint }: { back?: () => void; next?: { label: string; disabled?: boolean; onClick: () => void }; hint?: string }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      {back ? (
        <Button variant="ghost" size="sm" onClick={back} className="text-muted-foreground">
          Retour
        </Button>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-3">
        {hint && <span className="text-[12px] text-muted-foreground">{hint}</span>}
        {next && (
          <Button size="sm" disabled={next.disabled} onClick={next.onClick} data-testid="studio-next">
            {next.label}
            <SignIcon name="arrowRight" />
          </Button>
        )}
      </div>
    </div>
  );
}

function Turns({ envelope, recipients, current }: { envelope: Envelope; recipients: Recipient[]; current: string }) {
  return (
    <ol className="flex items-center gap-1.5" aria-label="Ordre de signature">
      {envelope.recipients
        .filter((r) => r.role === "signer" || r.role === "approver")
        .map((r) => {
          const i = recipients.findIndex((x) => x.id === r.id);
          return (
            <li key={r.id} className="flex items-center gap-1.5 rounded-full bg-surface-1 py-1 pr-2.5 pl-1 text-[12px]" aria-current={r.id === current ? "step" : undefined}>
              <span
                className={cn("grid size-6 place-items-center rounded-full text-[9.5px] font-semibold", r.state === "signed" || r.id === current ? "text-white" : "bg-surface-3 text-muted-foreground")}
                style={r.state === "signed" || r.id === current ? { background: recipientTone(i), ...inkOn(recipientTone(i)) } : undefined}
              >
                {initialsOf(r.name)}
              </span>
              <span className={r.id === current ? "font-medium" : "text-muted-foreground"}>{r.state === "signed" ? "Signé" : r.id === current ? "Signe" : "Attend"}</span>
            </li>
          );
        })}
    </ol>
  );
}
