import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

/** Keyboard hint chip, e.g. ⌘K. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-md border border-white/10 bg-white/5 px-1.5",
        "font-mono text-mono-sm text-ink-tertiary tnum",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
