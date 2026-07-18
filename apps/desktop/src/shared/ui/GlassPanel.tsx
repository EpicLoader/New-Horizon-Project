import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  /** elevate = stronger shadow (floating rooms vs dock) */
  elevate?: boolean;
}

/** Reusable glassmorphic container (docs/05-design-system.md#components). */
export const GlassPanel = forwardRef<HTMLDivElement, GlassPanelProps>(
  function GlassPanel({ className, elevate, ...rest }, ref) {
    return (
      <div
        ref={ref}
        className={cn("glass lit-edge rounded-xl", elevate ? "shadow-float" : "shadow-room", className)}
        {...rest}
      />
    );
  },
);
