// vip/ui components built on @zag-js, rewritten on what the site already carries (React Aria
// Components, motion), with the same props, so the blocks that use them import as they are.

/** SegmentedControl: zag's radio-group machine → React Aria's RadioGroup, the thumb slides with motion. */
export const SEGMENTED_CONTROL = `"use client";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { Children, createContext, type CSSProperties, type ReactNode, type Ref, useContext, useId } from "react";
import { Radio, RadioGroup, type RadioGroupProps } from "react-aria-components";
import { tv } from "tailwind-variants";
import { touchTarget } from "./button-styles";
import { springSnappy } from "./motion";
import { type Size, SizeProvider, useSize } from "./size";

const segmentedControlStyles = tv({
  base: "relative isolate inline-grid max-w-full auto-cols-fr grid-flow-col gap-0.5 rounded-lg bg-secondary p-1 text-foreground inset-ring inset-ring-border [--touch-target:2.75rem] data-[invalid]:inset-ring-destructive data-[orientation=vertical]:[--touch-target:100%] data-[orientation=vertical]:auto-rows-fr data-[orientation=vertical]:grid-flow-row forced-colors:border forced-colors:border-[ButtonBorder]",
  variants: {
    size: {
      xs: "rounded-md p-0.5",
      sm: "rounded-lg p-0.5",
      md: "rounded-lg p-1",
      lg: "rounded-xl p-1",
      xl: "gap-1 rounded-2xl p-1",
    },
    fullWidth: {
      true: "w-full",
    },
  },
  defaultVariants: { size: "md" },
});

const segmentedControlIndicatorStyles = tv({
  base: "absolute inset-0 -z-10 border border-border bg-card forced-colors:border-[Highlight] forced-colors:bg-[Highlight]",
  variants: {
    size: {
      xs: "rounded-sm",
      sm: "rounded-md",
      md: "rounded-md",
      lg: "rounded-lg",
      xl: "rounded-xl",
    },
  },
  defaultVariants: { size: "md" },
});

const segmentedControlItemStyles = tv({
  base: "relative z-10 flex min-w-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent px-3 text-sm font-medium whitespace-nowrap text-muted-foreground select-none transition-[color,background-color,scale] duration-150 ease-out-quint outline-transparent outline-offset-4 hover:text-foreground data-[selected]:text-foreground data-[focus-visible]:outline-2 data-[focus-visible]:outline-solid data-[focus-visible]:-outline-offset-2 data-[focus-visible]:outline-ring data-[disabled]:cursor-default data-[disabled]:opacity-50 data-[readonly]:cursor-default motion-safe:active:scale-[0.98] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 forced-colors:data-[selected]:outline-2 forced-colors:data-[selected]:outline-[Highlight]",
  variants: {
    size: {
      xs: \`h-6 gap-1.5 rounded-sm px-2 text-xs [&_svg:not([class*='size-'])]:size-3.5 \${touchTarget}\`,
      sm: \`h-7 rounded-md px-2.5 \${touchTarget}\`,
      md: \`h-8 rounded-md px-3 \${touchTarget}\`,
      lg: \`h-10 rounded-lg px-4 text-base [&_svg:not([class*='size-'])]:size-5 \${touchTarget}\`,
      xl: "h-12 gap-2.5 rounded-xl px-5 text-base [&_svg:not([class*='size-'])]:size-5",
    },
  },
  defaultVariants: { size: "md" },
});

export type SegmentedControlOrientation = "horizontal" | "vertical";

/** The detail onValueChange receives (the same shape as before the rewrite). */
export interface ValueChangeDetails {
  value: string | null;
}

export interface SegmentedControlContextValue {
  /** The size shared by every segment. */
  size: Size;
  /** The layout direction shared by every segment. */
  orientation: SegmentedControlOrientation;
  /** Names the sliding thumb, so two controls on a page never share it. */
  layoutId: string;
}

const SegmentedControlPartsContext = createContext<SegmentedControlContextValue | null>(null);

export function useSegmentedControl(): SegmentedControlContextValue {
  const context = useContext(SegmentedControlPartsContext);
  if (!context) throw new Error("useSegmentedControl must be used inside a <SegmentedControl>.");
  return context;
}

export interface SegmentedControlProps extends Omit<RadioGroupProps, "children" | "value" | "defaultValue" | "onChange" | "orientation" | "isDisabled" | "isInvalid" | "isRequired" | "isReadOnly" | "className" | "style"> {
  /** The height of the segments. Every segment follows it. */
  size?: Size;
  /** Stretches the control and its segments to the width of the parent. */
  fullWidth?: boolean;
  /** The selected value, controlled. */
  value?: string | null;
  /** The selected value at first, uncontrolled. */
  defaultValue?: string | null;
  /** Called with the new value when the selection changes. */
  onValueChange?: (details: ValueChangeDetails) => void;
  /** Disables every segment. */
  disabled?: boolean;
  /** Marks the group and its segments as invalid. */
  invalid?: boolean;
  /** Requires a selection before the form submits. */
  required?: boolean;
  /** Keeps the value but stops changes. */
  readOnly?: boolean;
  /** Lays the segments in a row or a column. */
  orientation?: SegmentedControlOrientation;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export function SegmentedControl({
  size: sizeProp,
  fullWidth = false,
  orientation = "horizontal",
  className,
  children,
  value,
  defaultValue,
  onValueChange,
  disabled,
  invalid,
  required,
  readOnly,
  ref,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  ...props
}: SegmentedControlProps) {
  const size = useSize(sizeProp) ?? "md";
  const layoutId = \`segmented-thumb-\${useId()}\`;
  return (
    <SizeProvider size={size}>
      <SegmentedControlPartsContext value={{ size, orientation, layoutId }}>
        <LayoutGroup id={layoutId}>
          <RadioGroup
            {...props}
            ref={ref}
            aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : "Segments")}
            aria-labelledby={ariaLabelledBy}
            orientation={orientation}
            value={value === undefined ? undefined : value}
            defaultValue={defaultValue ?? undefined}
            onChange={(next) => onValueChange?.({ value: next })}
            isDisabled={disabled}
            isInvalid={invalid}
            isRequired={required}
            isReadOnly={readOnly}
            data-slot="segmented-control"
            data-size={size}
            className={segmentedControlStyles({ size, fullWidth, className })}
          >
            {children}
          </RadioGroup>
        </LayoutGroup>
      </SegmentedControlPartsContext>
    </SizeProvider>
  );
}

export interface SegmentedControlItemProps {
  /** The value that this segment sets. */
  value: string;
  /** Disables this segment only. */
  disabled?: boolean;
  className?: string;
  children: ReactNode;
  ref?: Ref<HTMLLabelElement>;
}

function segmentLabel(children: ReactNode): ReactNode {
  const parts: ReactNode[] = [];
  let text = "";
  const flush = () => {
    if (text.trim()) parts.push(<span key={\`label-\${parts.length}\`} className="min-w-0 truncate">{text}</span>);
    text = "";
  };
  for (const child of Children.toArray(children)) {
    if (typeof child === "string" || typeof child === "number") text += child;
    else {
      flush();
      parts.push(child);
    }
  }
  flush();
  return parts;
}

export function SegmentedControlItem({ value, disabled, className, children, ref }: SegmentedControlItemProps) {
  const { size } = useSegmentedControl();
  const reduce = useReducedMotion();
  return (
    <Radio value={value} isDisabled={disabled} ref={ref} data-slot="segmented-control-item" data-size={size} className={segmentedControlItemStyles({ size, className })}>
      {({ isSelected }) => (
        <>
          {isSelected ? (
            <motion.span layoutId="thumb" aria-hidden="true" data-slot="segmented-control-indicator" transition={reduce ? { duration: 0 } : springSnappy} className={segmentedControlIndicatorStyles({ size })} />
          ) : null}
          <span data-slot="segmented-control-text" className="flex min-w-0 items-center justify-center gap-2">
            {segmentLabel(children)}
          </span>
        </>
      )}
    </Radio>
  );
}
`;

/**
 * DataTable: vip/ui writes it against @tanstack/react-table 9 (alpha). The site and most projects
 * carry version 8: the same table, on version 8's names (useReactTable, row-model getters,
 * built-in filter names, sortingFn).
 */
export function dataTableOnV8(code) {
  return code
    .replace(/import \{[^}]*\} from "@tanstack\/react-table";/, `import {
  type ColumnDef,
  type ColumnFiltersState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type RowData,
  type SortingState,
  useReactTable,
} from "@tanstack/react-table";`)
    .replace(/const features = tableFeatures\(\{[\s\S]*?\}\);\n/, "")
    .replace(/ColumnDef<typeof features, T>/g, "ColumnDef<T>")
    .replace(/\? filterFn_equalsString\s*: filterFn_includesString/, '? ("equalsString" as const) : ("includesString" as const)')
    .replace(/sortFn: \(a, b, id\) =>/, "sortingFn: (a, b, id) =>")
    .replace(/(\n\s*)data: rows,/, "$1data: rows as T[],")
    .replace(/useTable\(\{\s*features,/, "useReactTable({\n    getCoreRowModel: getCoreRowModel(),\n    getFilteredRowModel: getFilteredRowModel(),\n    getPaginationRowModel: getPaginationRowModel(),\n    getSortedRowModel: getSortedRowModel(),");
}
