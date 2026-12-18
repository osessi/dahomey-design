import { useRender } from "@base-ui/react/use-render";
import type * as React from "react";
import { cn } from "@/lib/utils";

export function Table({ className, render, ...props }: React.ComponentProps<"table"> & { render?: useRender.RenderProp }) {
  return (
    <TableFrame render={render}>
      <table data-slot="table" className={cn("w-full caption-bottom text-sm", className)} {...props} />
    </TableFrame>
  );
}

function TableFrame({ render, children }: { render?: useRender.RenderProp; children: React.ReactNode }) {
  const defaultProps = { className: "relative w-full overflow-x-auto", "data-slot": "table-container", children };
  return useRender({ defaultTagName: "div", render, props: defaultProps });
}

export function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b [&_tr]:border-border", className)} {...props} />;
}

export function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
}

export function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={cn("border-b border-border transition-colors hover:bg-accent/50 data-[state=selected]:bg-accent", className)} {...props} />;
}

export function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return <th data-slot="table-head" className={cn("h-9 px-3 text-left align-middle text-xs font-medium whitespace-nowrap text-muted-foreground", className)} {...props} />;
}

export function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("px-3 py-2.5 align-middle", className)} {...props} />;
}
