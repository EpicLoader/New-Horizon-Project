import { motion } from "framer-motion";
import type { Person } from "@/shared/types/domain";
import { Avatar } from "@/shared/ui/Avatar";
import { cn } from "@/shared/lib/utils";
import { ACTIVITY_COLOR, ACTIVITY_EMOJI, ACTIVITY_LABEL } from "./activity";

interface LivingCardProps {
  person: Person;
  size?: "sm" | "md" | "lg";
  draggable?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * A person's living card (docs/05-design-system.md#components). Broadcasts
 * presence: ripples on typing, glows on speaking, dims when away/offline.
 */
export function LivingCard({ person, size = "md", onClick, className }: LivingCardProps) {
  const speaking = person.activity === "speaking";
  const typing = person.activity === "typing";
  const away = person.status === "away" || person.status === "offline";

  const avatarSize = size === "lg" ? 56 : size === "sm" ? 32 : 44;

  return (
    <motion.button
      type="button"
      layout
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className={cn(
        "group relative flex w-full items-center gap-3 rounded-lg border border-white/8 bg-surface/70 p-3 text-left",
        "lit-edge transition-colors hover:border-white/15",
        away && "opacity-55",
        className,
      )}
      style={{
        boxShadow: speaking ? "0 0 22px rgba(61,214,140,0.30), 0 4px 14px rgba(0,0,0,0.4)" : "0 4px 14px rgba(0,0,0,0.35)",
      }}
    >
      <div className="relative">
        {/* typing ripple */}
        {typing && (
          <motion.span
            aria-hidden
            className="absolute inset-0 rounded-full"
            style={{ border: "1.5px solid rgba(110,168,255,0.6)" }}
            animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        <Avatar
          person={person}
          size={avatarSize}
          ring={speaking ? "speaking" : "none"}
          showPresence
        />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate font-semibold text-ink-primary text-body-md">
            {person.displayName}
          </span>
          {person.customStatus && (
            <span className="truncate text-body-sm text-ink-tertiary">{person.customStatus}</span>
          )}
        </div>
        <div className="mt-0.5 flex items-center gap-1.5">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: ACTIVITY_COLOR[person.activity ?? "idle"] }}
          />
          <span
            className="truncate text-body-sm"
            style={{ color: ACTIVITY_COLOR[person.activity ?? "idle"] }}
          >
            {ACTIVITY_EMOJI[person.activity ?? "idle"]} {ACTIVITY_LABEL[person.activity ?? "idle"]}
          </span>
        </div>
      </div>
    </motion.button>
  );
}
