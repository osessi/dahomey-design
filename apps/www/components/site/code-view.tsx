import { cn } from "@/lib/utils";
import type { CodeLine } from "./highlight";

/** Pre-highlighted code (see highlight.ts), rendered without client JavaScript. */
export function CodeView({ lines, className }: { lines: CodeLine[]; className?: string }) {
  return (
    <pre className={cn("dh-code", className)}>
      <code>
        {lines.map((line, i) => (
          <span key={i} className="dh-code-line">
            {line.map(([text, cls], j) =>
              cls ? (
                <span key={j} className={cls}>
                  {text}
                </span>
              ) : (
                text
              ),
            )}
            {"\n"}
          </span>
        ))}
      </code>
    </pre>
  );
}
