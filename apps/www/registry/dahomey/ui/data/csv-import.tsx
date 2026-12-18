/*
 * CSV import in four steps: drop a file, line its columns up with your fields, check every
 * row, import.
 *
 * The file is read in the browser. Columns are matched to fields by name and alias (accents
 * and case ignored), shown as proposals; picking a field another column holds moves it.
 * Every value is checked against its field's type (e-mail, number, date, phone, web address,
 * list of choices) and each error names its spreadsheet line. Rows in error can be skipped.
 */
"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import * as React from "react";
import { cn } from "@/lib/utils";
import { FOCUS, GHOST, Icon, LiveRegion, MiniSelect, PRIMARY, Rosette, TOOL } from "./data-ui";
import {
  type ColumnMapping,
  type CsvParseResult,
  type ImportField,
  type RowError,
  assignColumn,
  buildRecords,
  clampCell,
  mappingIssues,
  parseCsv,
  suggestMapping,
  validateRows,
} from "./csv";

export type { ImportField } from "./csv";

export type CsvImportProps = {
  fields: ImportField[];
  /**
   * Receives the typed records. Report progress (0 to 1) to fill the bar; resolve when done,
   * throw to show the error.
   */
  onImport: (records: Record<string, string | number | null>[], ctx: { onProgress: (fraction: number) => void }) => Promise<void> | void;
  /** What one record is called, singular and plural: ["contact", "contacts"]. */
  noun?: [string, string];
  /** A sample file offered on the first step. */
  sample?: { name: string; content: string };
  /** Largest accepted file, in bytes. Default 5 MB. */
  maxSize?: number;
  locale?: "fr" | "en";
  /** Called with « Terminé ». */
  onDone?: () => void;
  className?: string;
};

type Step = "file" | "map" | "check" | "import";
const STEPS: Step[] = ["file", "map", "check", "import"];

const T = {
  fr: {
    steps: { file: "Fichier", map: "Colonnes", check: "Vérification", import: "Import" },
    drop: "Dépose ton fichier CSV ici",
    or: "ou",
    browse: "parcours tes fichiers",
    accepts: (mb: number) => `CSV, TSV ou TXT, ${mb} Mo au plus. Première ligne : les en-têtes.`,
    sample: "Essayer avec un fichier d'exemple",
    tooBig: (mb: number) => `Ce fichier dépasse ${mb} Mo.`,
    wrongType: "Ce fichier n'est pas un CSV.",
    emptyFile: "Ce fichier est vide ou n'a pas d'en-têtes.",
    columns: (n: number) => `${n} colonne${n > 1 ? "s" : ""}`,
    rows: (n: number) => `${n.toLocaleString("fr-FR")} ligne${n > 1 ? "s" : ""}`,
    sep: (d: string) => `séparateur ${d === "\t" ? "tabulation" : `« ${d} »`}`,
    change: "Changer de fichier",
    fileColumn: "Colonne du fichier",
    field: "Champ",
    skip: "Ne pas importer",
    proposed: "Proposé",
    required: "requis",
    missing: (list: string) => `À associer : ${list}`,
    mapped: (n: number, total: number) => `${n} sur ${total} colonnes importées`,
    back: "Retour",
    next: "Continuer",
    valid: (n: number) => `${n.toLocaleString("fr-FR")} valide${n > 1 ? "s" : ""}`,
    invalid: (n: number) => `${n.toLocaleString("fr-FR")} en erreur`,
    errors: (n: number) => `${n.toLocaleString("fr-FR")} erreur${n > 1 ? "s" : ""}`,
    line: (n: number) => `Ligne ${n}`,
    skipInvalid: "Ignorer les lignes en erreur",
    noErrors: "Aucune erreur : toutes les lignes sont prêtes.",
    preview: (n: number, total: number) => `Aperçu des ${n} premières lignes sur ${total.toLocaleString("fr-FR")}`,
    importN: (n: number, noun: string) => `Importer ${n.toLocaleString("fr-FR")} ${noun}`,
    importing: (noun: string) => `Import des ${noun}…`,
    done: (n: number, noun: string) => `${n.toLocaleString("fr-FR")} ${noun} importé${n > 1 ? "s" : ""}`,
    skipped: (n: number) => `${n.toLocaleString("fr-FR")} ligne${n > 1 ? "s" : ""} ignorée${n > 1 ? "s" : ""}`,
    again: "Importer un autre fichier",
    finish: "Terminé",
    failed: "L'import a échoué.",
    retry: "Réessayer",
    moreErrors: (n: number) => `et ${n.toLocaleString("fr-FR")} autre${n > 1 ? "s" : ""}`,
    stepOf: (i: number, n: number, label: string) => `Étape ${i} sur ${n} : ${label}`,
  },
  en: {
    steps: { file: "File", map: "Columns", check: "Review", import: "Import" },
    drop: "Drop your CSV file here",
    or: "or",
    browse: "browse your files",
    accepts: (mb: number) => `CSV, TSV or TXT, up to ${mb} MB. First line: headers.`,
    sample: "Try with a sample file",
    tooBig: (mb: number) => `This file is over ${mb} MB.`,
    wrongType: "This file is not a CSV.",
    emptyFile: "This file is empty or has no headers.",
    columns: (n: number) => `${n} column${n > 1 ? "s" : ""}`,
    rows: (n: number) => `${n.toLocaleString("en-GB")} row${n > 1 ? "s" : ""}`,
    sep: (d: string) => `${d === "\t" ? "tab" : `“${d}”`} separated`,
    change: "Change file",
    fileColumn: "File column",
    field: "Field",
    skip: "Don't import",
    proposed: "Suggested",
    required: "required",
    missing: (list: string) => `Still to map: ${list}`,
    mapped: (n: number, total: number) => `${n} of ${total} columns imported`,
    back: "Back",
    next: "Continue",
    valid: (n: number) => `${n.toLocaleString("en-GB")} valid`,
    invalid: (n: number) => `${n.toLocaleString("en-GB")} with errors`,
    errors: (n: number) => `${n.toLocaleString("en-GB")} error${n > 1 ? "s" : ""}`,
    line: (n: number) => `Line ${n}`,
    skipInvalid: "Skip rows with errors",
    noErrors: "No errors: every row is ready.",
    preview: (n: number, total: number) => `First ${n} of ${total.toLocaleString("en-GB")} rows`,
    importN: (n: number, noun: string) => `Import ${n.toLocaleString("en-GB")} ${noun}`,
    importing: (noun: string) => `Importing ${noun}…`,
    done: (n: number, noun: string) => `${n.toLocaleString("en-GB")} ${noun} imported`,
    skipped: (n: number) => `${n.toLocaleString("en-GB")} row${n > 1 ? "s" : ""} skipped`,
    again: "Import another file",
    finish: "Done",
    failed: "The import failed.",
    retry: "Retry",
    moreErrors: (n: number) => `and ${n.toLocaleString("en-GB")} more`,
    stepOf: (i: number, n: number, label: string) => `Step ${i} of ${n}: ${label}`,
  },
};

const PREVIEW_ROWS = 50;

export function CsvImport({ fields, onImport, noun = ["ligne", "lignes"], sample, maxSize = 5 * 1024 * 1024, locale = "fr", onDone, className }: CsvImportProps) {
  const t = T[locale];
  const reduced = useReducedMotion() ?? false;
  const [step, setStep] = React.useState<Step>("file");
  const [fileName, setFileName] = React.useState("");
  const [parsed, setParsed] = React.useState<CsvParseResult | null>(null);
  const [mapping, setMapping] = React.useState<ColumnMapping>({});
  const [suggested, setSuggested] = React.useState<(string | null)[]>([]);
  const [error, setError] = React.useState("");
  const [skipInvalid, setSkipInvalid] = React.useState(true);
  const [progress, setProgress] = React.useState<number | null>(null);
  const [result, setResult] = React.useState<{ imported: number; skipped: number } | null>(null);
  const [failed, setFailed] = React.useState(false);
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const mb = Math.round(maxSize / 1024 / 1024);

  const go = (next: Step) => {
    setStep(next);
    requestAnimationFrame(() => headingRef.current?.focus());
  };

  const load = (name: string, text: string) => {
    const res = parseCsv(text);
    if (res.headers.length === 0) {
      setError(t.emptyFile);
      return;
    }
    const s = suggestMapping(res.headers, fields);
    setFileName(name);
    setParsed(res);
    setMapping(s.mapping);
    setSuggested(s.suggestions.map((x) => x?.field ?? null));
    setError("");
    go("map");
  };

  const onFile = async (file: File) => {
    if (!/\.(csv|tsv|txt)$/i.test(file.name) && !/csv|text\/plain|tab-separated/.test(file.type)) return setError(t.wrongType);
    if (file.size > maxSize) return setError(t.tooBig(mb));
    load(file.name, await file.text());
  };

  const issues = parsed ? mappingIssues(parsed.headers.length, fields, mapping) : null;
  const errors = React.useMemo<RowError[]>(() => (parsed && step !== "file" && step !== "map" ? validateRows(parsed.rows, mapping, fields, locale) : []), [parsed, mapping, fields, locale, step]);
  const badRows = React.useMemo(() => new Set(errors.map((e) => e.row)), [errors]);
  const total = parsed?.rows.length ?? 0;
  const importCount = skipInvalid ? total - badRows.size : total;

  const runImport = async () => {
    if (!parsed) return;
    go("import");
    setFailed(false);
    setProgress(0);
    const records = buildRecords(parsed.rows, mapping, fields, { skipInvalid, errors });
    try {
      await onImport(records, { onProgress: (f) => setProgress(Math.max(0, Math.min(1, f))) });
      setProgress(1);
      setResult({ imported: records.length, skipped: total - records.length });
    } catch {
      setFailed(true);
      setProgress(null);
    }
  };

  const reset = () => {
    setParsed(null);
    setFileName("");
    setMapping({});
    setResult(null);
    setProgress(null);
    setFailed(false);
    go("file");
  };

  const index = STEPS.indexOf(step);
  const mappedFields = parsed
    ? Object.entries(mapping)
        .filter(([, f]) => f)
        .map(([i, f]) => ({ column: Number(i), field: fields.find((x) => x.id === f)! }))
        .filter((x) => x.field)
        .sort((a, b) => a.column - b.column)
    : [];

  return (
    <section className={cn("grid gap-4 rounded-xl bg-surface-1 p-4 sm:p-5", className)} aria-labelledby="csv-step-title" data-slot="csv-import">
      <LiveRegion message={t.stepOf(index + 1, STEPS.length, t.steps[step])} />
      <ol className="flex items-center gap-1.5 text-[12px]" aria-label={locale === "fr" ? "Étapes" : "Steps"}>
        {STEPS.map((s, i) => (
          <li key={s} className="flex min-w-0 items-center gap-1.5" aria-current={s === step ? "step" : undefined}>
            <span
              className={cn(
                "grid size-5 shrink-0 place-content-center rounded-full font-mono text-[11px] transition-colors",
                i < index || (s === "import" && result) ? "text-primary" : i === index ? "bg-primary text-primary-foreground" : "bg-surface-3 text-muted-foreground",
              )}
            >
              {i < index || (s === "import" && result) ? <Rosette className="size-5" /> : i + 1}
            </span>
            <span className={cn("truncate max-sm:hidden", i === index ? "font-medium text-foreground" : "text-muted-foreground")}>{t.steps[s]}</span>
            {i < STEPS.length - 1 && <span aria-hidden="true" className={cn("h-px w-4 shrink-0 sm:w-8", i < index ? "bg-primary" : "bg-border")} />}
          </li>
        ))}
      </ol>

      <h3 id="csv-step-title" ref={headingRef} tabIndex={-1} className="sr-only">
        {t.steps[step]}
      </h3>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: reduced ? 0.1 : 0.18, ease: [0.2, 0, 0, 1] }}
          className="grid min-w-0 gap-4"
        >
          {step === "file" && <Dropzone t={t} mb={mb} error={error} onFile={onFile} sample={sample ? () => load(sample.name, sample.content) : undefined} />}

          {step === "map" && parsed && issues && (
            <>
              <FileSummary t={t} name={fileName} parsed={parsed} onChange={reset} />
              <div className="grid gap-px overflow-hidden rounded-lg">
                <div className="grid grid-cols-[minmax(0,1fr)_16px_minmax(0,1fr)] items-center gap-3 bg-surface-2 px-3 py-2 text-[11px] font-semibold tracking-[0.05em] text-[var(--faint,var(--muted-foreground))] uppercase sm:grid-cols-[minmax(0,1fr)_16px_minmax(0,220px)]">
                  <span>{t.fileColumn}</span>
                  <span />
                  <span>{t.field}</span>
                </div>
                <ul className="grid max-h-[360px] gap-px overflow-y-auto [scrollbar-width:thin]">
                  {parsed.headers.map((h, i) => {
                    const samples = parsed.rows.slice(0, 3).map((r) => r[i]).filter(Boolean);
                    const f = mapping[i] ?? null;
                    const proposed = f !== null && suggested[i] === f;
                    return (
                      <li key={i} className={cn("grid grid-cols-[minmax(0,1fr)_16px_minmax(0,1fr)] items-center gap-3 bg-surface-2/50 px-3 py-2 sm:grid-cols-[minmax(0,1fr)_16px_minmax(0,220px)]", f === null && "opacity-70")}>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium">{h || <span className="text-muted-foreground italic">{`#${i + 1}`}</span>}</p>
                          <p className="truncate text-[12px] text-muted-foreground">{samples.map((x) => clampCell(x, 24)).join(" · ") || "—"}</p>
                        </div>
                        <Icon.arrowRight className={cn("size-4", f ? "text-primary" : "text-muted-foreground")} />
                        <div className="flex min-w-0 items-center gap-1.5">
                          <MiniSelect
                            label={`${t.field} : ${h || `#${i + 1}`}`}
                            value={f ?? "__skip"}
                            onChange={(v) => setMapping((m) => assignColumn(m, i, v === "__skip" ? null : v))}
                            options={[{ value: "__skip", label: t.skip }, ...fields.map((x) => ({ value: x.id, label: x.required ? `${x.label} *` : x.label }))]}
                            className="min-w-0 flex-1"
                          />
                          {proposed && <span className="shrink-0 rounded-[5px] bg-[color-mix(in_oklab,var(--primary)_14%,transparent)] px-1.5 py-0.5 text-[11px] font-medium text-foreground max-sm:hidden">{t.proposed}</span>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <p className={cn("min-w-0 flex-1 text-[12px]", issues.missingRequired.length ? "text-destructive" : "text-muted-foreground")} aria-live="polite">
                  {issues.missingRequired.length ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Icon.warning className="size-3.5" />
                      {t.missing(issues.missingRequired.map((f) => f.label).join(", "))}
                    </span>
                  ) : (
                    t.mapped(issues.mappedCount, parsed.headers.length)
                  )}
                </p>
                <button type="button" className={cn(GHOST, FOCUS)} onClick={reset}>
                  {t.back}
                </button>
                <button type="button" className={cn(PRIMARY, FOCUS)} disabled={!issues.ready} onClick={() => go("check")}>
                  {t.next}
                  <Icon.arrowRight className="size-3.5" />
                </button>
              </div>
            </>
          )}

          {step === "check" && parsed && (
            <>
              <div className="flex flex-wrap items-center gap-2 text-[13px]">
                <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-surface-2 px-2.5">
                  <Rosette className="size-3.5 text-primary" />
                  {t.valid(total - badRows.size)}
                </span>
                {badRows.size > 0 && (
                  <span className="inline-flex h-7 items-center gap-1.5 rounded-md bg-[color-mix(in_oklab,var(--destructive)_14%,transparent)] px-2.5">
                    <Icon.warning className="size-3.5 text-destructive" />
                    {t.invalid(badRows.size)} · {t.errors(errors.length)}
                  </span>
                )}
              </div>

              <div className="grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_260px]">
                <div className="min-w-0">
                  <div className="max-h-[320px] overflow-auto rounded-lg bg-surface-2/50 [scrollbar-width:thin]" tabIndex={0} role="region" aria-label={t.preview(Math.min(PREVIEW_ROWS, total), total)}>
                    <table className="w-full border-separate border-spacing-0 text-[12px]">
                      <thead>
                        <tr>
                          <th scope="col" className="sticky top-0 left-0 z-[2] bg-surface-2 px-2.5 py-2 text-left font-mono text-[11px] font-normal text-muted-foreground">
                            #
                          </th>
                          {mappedFields.map(({ field }) => (
                            <th key={field.id} scope="col" className="sticky top-0 z-[1] bg-surface-2 px-2.5 py-2 text-left font-medium whitespace-nowrap text-muted-foreground">
                              {field.label}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {parsed.rows.slice(0, PREVIEW_ROWS).map((row, r) => {
                          const bad = badRows.has(r);
                          return (
                            <tr key={r} className={cn(bad && skipInvalid && "opacity-55")}>
                              <td className="sticky left-0 bg-surface-1 px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">{r + 2}</td>
                              {mappedFields.map(({ column, field }) => {
                                const err = errors.find((e) => e.row === r && e.column === column);
                                return (
                                  <td
                                    key={field.id}
                                    title={err?.message}
                                    className={cn("max-w-[220px] truncate px-2.5 py-1.5 whitespace-nowrap", err && "bg-[color-mix(in_oklab,var(--destructive)_16%,transparent)] text-foreground")}
                                  >
                                    {clampCell(row[column] ?? "", 40) || <span className="text-muted-foreground">—</span>}
                                    {err && <span className="sr-only"> ({err.message})</span>}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-1.5 text-[11px] text-muted-foreground">{t.preview(Math.min(PREVIEW_ROWS, total), total)}</p>
                </div>

                <div className="grid content-start gap-2">
                  {errors.length === 0 ? (
                    <p className="flex items-center gap-2 rounded-lg bg-surface-2/60 p-3 text-[13px]">
                      <Rosette className="size-4 shrink-0 text-primary" />
                      {t.noErrors}
                    </p>
                  ) : (
                    <>
                      <ul className="grid max-h-[260px] gap-px overflow-y-auto rounded-lg [scrollbar-width:thin]" aria-label={t.errors(errors.length)}>
                        {errors.slice(0, 60).map((e, i) => (
                          <li key={i} className="grid gap-0.5 bg-surface-2/60 px-3 py-2 text-[12px]">
                            <span className="flex items-center justify-between gap-2">
                              <span className="font-medium">{t.line(e.line)}</span>
                              <span className="truncate text-muted-foreground">{fields.find((f) => f.id === e.field)?.label}</span>
                            </span>
                            <span className="text-destructive">
                              {e.message}
                              {e.value && <span className="text-muted-foreground"> · « {clampCell(e.value, 28)} »</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                      {errors.length > 60 && <p className="text-[11px] text-muted-foreground">{t.moreErrors(errors.length - 60)}</p>}
                      <label className="flex cursor-pointer items-center gap-2.5 rounded-lg bg-surface-2/60 px-3 py-2.5 text-[13px]">
                        <input type="checkbox" checked={skipInvalid} onChange={(e) => setSkipInvalid(e.currentTarget.checked)} className="size-4 accent-[var(--primary)]" />
                        {t.skipInvalid}
                      </label>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2">
                <button type="button" className={cn(GHOST, FOCUS)} onClick={() => go("map")}>
                  {t.back}
                </button>
                <button type="button" className={cn(PRIMARY, FOCUS)} disabled={importCount === 0} onClick={runImport}>
                  {t.importN(importCount, importCount > 1 ? noun[1] : noun[0])}
                </button>
              </div>
            </>
          )}

          {step === "import" && (
            <div className="grid justify-items-center gap-3 py-8 text-center">
              {result ? (
                <>
                  <motion.span
                    initial={reduced ? false : { scale: 0.6, rotate: -30, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 380, damping: 18 }}
                    className="text-primary"
                  >
                    <Rosette className="size-10" />
                  </motion.span>
                  <p className="text-[15px] font-semibold" role="status">
                    {t.done(result.imported, result.imported > 1 ? noun[1] : noun[0])}
                  </p>
                  {result.skipped > 0 && <p className="text-[13px] text-muted-foreground">{t.skipped(result.skipped)}</p>}
                  <div className="mt-2 flex gap-2">
                    <button type="button" className={cn(TOOL, FOCUS)} onClick={reset}>
                      {t.again}
                    </button>
                    {onDone && (
                      <button type="button" className={cn(PRIMARY, FOCUS)} onClick={onDone}>
                        {t.finish}
                      </button>
                    )}
                  </div>
                </>
              ) : failed ? (
                <>
                  <Icon.warning className="size-8 text-destructive" />
                  <p className="text-[14px] font-medium" role="alert">
                    {t.failed}
                  </p>
                  <button type="button" className={cn(TOOL, FOCUS)} onClick={() => go("check")}>
                    {t.retry}
                  </button>
                </>
              ) : (
                <>
                  <p className="text-[14px] font-medium">{t.importing(noun[1])}</p>
                  <div
                    role="progressbar"
                    aria-label={t.importing(noun[1])}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress === null ? undefined : Math.round(progress * 100)}
                    className="h-1.5 w-full max-w-sm overflow-hidden rounded-full bg-surface-3"
                  >
                    <span className="block h-full rounded-full bg-primary transition-[width] duration-200 ease-out motion-reduce:transition-none" style={{ width: `${Math.round((progress ?? 0) * 100)}%` }} />
                  </div>
                  <p className="font-mono text-[12px] text-muted-foreground tabular-nums">{Math.round((progress ?? 0) * 100)} %</p>
                </>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}

function FileSummary({ t, name, parsed, onChange }: { t: (typeof T)["fr"]; name: string; parsed: CsvParseResult; onChange: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-lg bg-surface-2/60 px-3 py-2.5">
      <span className="grid size-8 shrink-0 place-content-center rounded-md bg-surface-3 text-muted-foreground">
        <Icon.file />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium">{name}</p>
        <p className="text-[12px] text-muted-foreground">
          {t.columns(parsed.headers.length)} · {t.rows(parsed.rows.length)} · {t.sep(parsed.delimiter)}
        </p>
      </div>
      <button type="button" className={cn(GHOST, FOCUS)} onClick={onChange}>
        {t.change}
      </button>
    </div>
  );
}

function Dropzone({ t, mb, error, onFile, sample }: { t: (typeof T)["fr"]; mb: number; error: string; onFile: (f: File) => void; sample?: () => void }) {
  const [over, setOver] = React.useState(false);
  const input = React.useRef<HTMLInputElement>(null);
  const id = React.useId();
  return (
    <div className="grid gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const f = e.dataTransfer.files[0];
          if (f) onFile(f);
        }}
        className={cn(
          "relative grid min-h-[200px] place-content-center justify-items-center gap-2 rounded-xl bg-surface-2/60 p-6 text-center transition-colors duration-150 motion-reduce:transition-none",
          over && "bg-[color-mix(in_oklab,var(--surface-2),var(--primary)_14%)]",
        )}
        data-over={over || undefined}
      >
        {/* The animated corner marks are the drop target's outline: drawn, not bordered. */}
        <span aria-hidden="true" className={cn("pointer-events-none absolute inset-3 rounded-lg transition-[inset,opacity] duration-200 motion-reduce:transition-none", over ? "inset-2 opacity-100" : "opacity-60")}>
          {["top-0 left-0 border-t-2 border-l-2 rounded-tl-lg", "top-0 right-0 border-t-2 border-r-2 rounded-tr-lg", "bottom-0 left-0 border-b-2 border-l-2 rounded-bl-lg", "right-0 bottom-0 border-r-2 border-b-2 rounded-br-lg"].map((c) => (
            <span key={c} className={cn("absolute size-4", c, over ? "border-primary" : "border-[var(--faint,var(--muted-foreground))]")} />
          ))}
        </span>
        <span className={cn("grid size-10 place-content-center rounded-full bg-surface-3 transition-transform duration-200 motion-reduce:transition-none", over ? "-translate-y-1 text-primary" : "text-muted-foreground")}>
          <Icon.upload className="size-5" />
        </span>
        <p className="text-[14px] font-medium">{t.drop}</p>
        <p className="text-[13px] text-muted-foreground">
          {t.or}{" "}
          <button type="button" onClick={() => input.current?.click()} className="cursor-pointer font-medium text-foreground underline decoration-[var(--faint)] underline-offset-4 hover:decoration-current focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            {t.browse}
          </button>
        </p>
        <p id={`${id}-hint`} className="text-[12px] text-[var(--faint,var(--muted-foreground))]">
          {t.accepts(mb)}
        </p>
        <input
          ref={input}
          type="file"
          accept=".csv,.tsv,.txt,text/csv,text/plain"
          className="sr-only"
          tabIndex={-1}
          aria-label={t.browse}
          aria-describedby={`${id}-hint`}
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            if (f) onFile(f);
            e.currentTarget.value = "";
          }}
        />
      </div>
      {error && (
        <p role="alert" className="flex items-center gap-1.5 text-[13px] text-destructive">
          <Icon.warning className="size-3.5" />
          {error}
        </p>
      )}
      {sample && (
        <button type="button" onClick={sample} className={cn(GHOST, FOCUS, "justify-self-start")}>
          <Icon.sparkle />
          {t.sample}
        </button>
      )}
    </div>
  );
}
