/*
 * The properties of one record: label on the left, value on the right.
 *
 * The label column is one CSS variable on the list, so labels line up without any row
 * knowing about the others and without a grid that collapses when a value wraps. An absent
 * value says what is missing (« non renseigné »), never a dash that reads as a value. A
 * property can be edited in place: click it or press Entrée, Entrée saves, Échap cancels.
 *
 * Original Dahomey code.
 */
"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type PropertyListProps = {
  children: React.ReactNode;
  /** Width of the label column. Default 9rem. */
  labelWidth?: string;
  className?: string;
};

export function PropertyList({ children, labelWidth = "9rem", className }: PropertyListProps) {
  return (
    <dl className={cn("grid gap-0.5", className)} style={{ "--property-label-width": labelWidth } as React.CSSProperties} data-slot="property-list">
      {children}
    </dl>
  );
}

export type PropertyEdit = {
  /** The raw value being edited. */
  value: string;
  onCommit: (value: string) => void;
  type?: "text" | "number" | "email" | "url" | "tel";
  placeholder?: string;
};

export type PropertyProps = {
  label: string;
  /** A 16 px glyph before the label. */
  icon?: React.ReactNode;
  /** The value. undefined, null or false render `absent`. */
  children?: React.ReactNode;
  /** What is true when there is no value. Default « non renseigné ». */
  absent?: string;
  /** Makes the value editable in place. */
  edit?: PropertyEdit;
  className?: string;
};

export function Property({ label, icon, children, absent = "non renseigné", edit, className }: PropertyProps) {
  const empty = children === undefined || children === null || children === false || children === "";
  const [editing, setEditing] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const done = React.useRef(false);

  const finish = (value: string | null) => {
    if (done.current) return;
    done.current = true;
    setEditing(false);
    if (value !== null && edit && value !== edit.value) edit.onCommit(value);
    requestAnimationFrame(() => buttonRef.current?.focus());
  };

  const content = empty ? <span className="text-muted-foreground">{absent}</span> : children;

  return (
    <div className={cn("flex min-h-8 items-start gap-2", className)} data-slot="property" data-absent={empty ? "" : undefined}>
      <dt className="flex w-[var(--property-label-width)] shrink-0 items-center gap-1.5 py-1.5 text-[13px] text-muted-foreground select-none">
        {icon && (
          <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-4">
            {icon}
          </span>
        )}
        <span className="truncate">{label}</span>
      </dt>
      <dd className="min-w-0 flex-1 text-[13px] text-foreground select-text">
        {edit ? (
          editing ? (
            <input
              autoFocus
              type={edit.type === "number" ? "text" : (edit.type ?? "text")}
              inputMode={edit.type === "number" ? "decimal" : undefined}
              defaultValue={edit.value}
              placeholder={edit.placeholder}
              aria-label={label}
              onFocus={(e) => {
                done.current = false;
                e.currentTarget.select();
              }}
              onBlur={(e) => finish(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  finish(e.currentTarget.value);
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  e.stopPropagation();
                  finish(null);
                }
              }}
              className="-mx-2 h-8 w-[calc(100%+1rem)] rounded-md bg-input/60 px-2 text-[13px] text-foreground inset-ring-1 inset-ring-ring outline-none"
            />
          ) : (
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setEditing(true)}
              aria-label={`${label} : ${empty ? absent : edit.value}. Modifier`}
              className="-mx-2 flex min-h-8 w-[calc(100%+1rem)] cursor-text items-center rounded-md px-2 text-left transition-colors duration-100 hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:transition-none"
            >
              <span className="min-w-0 truncate">{content}</span>
            </button>
          )
        ) : (
          <span className="flex min-h-8 items-center">{content}</span>
        )}
      </dd>
    </div>
  );
}
