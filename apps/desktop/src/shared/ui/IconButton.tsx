import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  active?: boolean;
  danger?: boolean;
  size?: "sm" | "md";
}

/** Minimal labeled icon button — keyboard accessible, never icon-only for AT. */
export function IconButton({
  icon,
  label,
  active,
  danger,
  size = "md",
  className,
  ...rest
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid place-items-center rounded-full border border-transparent transition-colors",
        "text-ink-secondary hover:text-ink-primary hover:bg-white/5",
        active && "text-ink-primary bg-white/10 accent-ring",
        danger && "hover:text-danger hover:bg-danger/10",
        size === "sm" ? "h-8 w-8" : "h-10 w-10",
        className,
      )}
      {...rest}
    >
      {icon}
    </button>
  );
}
