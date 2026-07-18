import { forwardRef, type HTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";
import { avatarGradient, initials } from "@/shared/lib/accent";
import type { Person } from "@/shared/types/domain";

interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  person: Pick<Person, "id" | "displayName" | "avatarHue" | "status">;
  size?: number;
  ring?: "none" | "voice" | "speaking" | "muted" | "ai";
  showPresence?: boolean;
}

const presenceColor: Record<Person["status"], string> = {
  online: "#3DD68C",
  idle: "#FFC24D",
  dnd: "#FF6B6B",
  away: "#6B7185",
  offline: "#424757",
};

/**
 * Living avatar — a deterministic gradient disc with optional presence dot and
 * voice ring states. Never uses images in Phase 0 (kept dependency-light).
 */
export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(function Avatar(
  { person, size = 40, ring = "none", showPresence = false, className, style, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size, ...style }}
      {...rest}
    >
      {/* voice / speaking ring */}
      {ring !== "none" && (
        <span
          aria-hidden
          className={cn(
            "absolute inset-0 rounded-full",
            ring === "speaking" && "animate-pulse-ring",
          )}
          style={{
            boxShadow:
              ring === "speaking"
                ? "0 0 0 2px rgba(61,214,140,0.9), 0 0 22px rgba(61,214,140,0.5)"
                : ring === "voice"
                  ? "0 0 0 1.5px rgba(61,214,140,0.45)"
                  : ring === "ai"
                    ? "0 0 0 1.5px rgba(183,148,255,0.55)"
                    : "0 0 0 1.5px rgba(255,255,255,0.12)",
            borderRadius: "999px",
          }}
        />
      )}
      <div
        className="grid h-full w-full place-items-center rounded-full font-semibold text-white/95 select-none"
        style={{
          background: avatarGradient(person.avatarHue),
          fontSize: Math.max(11, size * 0.34),
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.18), inset 0 -2px 6px rgba(0,0,0,0.25)",
        }}
      >
        {initials(person.displayName)}
      </div>
      {showPresence && (
        <span
          aria-hidden
          className="absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-deep"
          style={{
            width: Math.max(8, size * 0.26),
            height: Math.max(8, size * 0.26),
            background: presenceColor[person.status] ?? presenceColor.online,
          }}
        />
      )}
    </div>
  );
});
