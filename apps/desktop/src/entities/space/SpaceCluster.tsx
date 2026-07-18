import { useMemo } from "react";
import { motion } from "framer-motion";
import { Mic, Sparkles } from "lucide-react";
import type { Space } from "@/shared/types/domain";
import { useWorld } from "@/features/realtime/worldStore";
import { ACCENT_HEX } from "@/shared/lib/accent";
import { cn } from "@/shared/lib/utils";

interface SpaceClusterProps {
  space: Space;
  onEnter: () => void;
  index?: number;
}

/**
 * A Space rendered as a luminous cluster (docs/03-navigation-system.md, Level 0).
 * Shows monogram, name, room count, unread pull, voice activity, and an AI chip.
 * Clicking dives into the Space (Level 1).
 */
export function SpaceCluster({ space, onEnter, index = 0 }: SpaceClusterProps) {
  const rooms = useWorld((s) => s.rooms);
  const spaceRooms = useMemo(
    () => rooms.filter((r) => r.spaceId === space.id),
    [rooms, space.id],
  );
  const accent = ACCENT_HEX[space.accent];

  const totalUnread = spaceRooms.reduce((a, r) => a + r.unread, 0);
  const voiceRooms = spaceRooms.filter((r) => r.voiceParticipantIds.length > 0).length;
  const liveRooms = spaceRooms.filter((r) => r.live).length;
  const mentioned = spaceRooms.some((r) => r.mentioned);
  const topSummary = spaceRooms.find((r) => r.aiSummary)?.aiSummary;

  return (
    <motion.button
      type="button"
      layout
      onClick={onEnter}
      whileHover={{ scale: 1.04, y: -4 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 220, damping: 24, mass: 1.1 }}
      className={cn(
        "group relative flex w-[230px] flex-col items-center gap-3 rounded-xl border p-5 text-center",
        "border-white/10 bg-surface/50 lit-edge backdrop-blur-glass animate-breathe",
      )}
      style={{
        animationDelay: `${(index % 5) * 1.1}s`,
        boxShadow: `0 10px 50px ${accent}26, 0 4px 14px rgba(0,0,0,0.4)`,
      }}
    >
      {/* accent light leak */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-2 rounded-xl opacity-60 blur-2xl"
        style={{ background: `radial-gradient(60% 60% at 50% 30%, ${accent}33, transparent 70%)` }}
      />

      {/* monogram orb */}
      <div
        className="relative grid h-16 w-16 place-items-center rounded-full font-display text-xl font-bold text-white"
        style={{
          background: `radial-gradient(circle at 30% 25%, ${accent}ff, ${accent}aa 60%, ${accent}55)`,
          boxShadow: `0 0 28px ${accent}66, inset 0 1px 0 rgba(255,255,255,0.35)`,
        }}
      >
        {space.monogram}
        {/* breathing ring */}
        <motion.span
          aria-hidden
          className="absolute inset-0 rounded-full"
          style={{ border: `1.5px solid ${accent}55` }}
          animate={{ scale: [1, 1.18], opacity: [0.6, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeOut", delay: index * 0.5 }}
        />
      </div>

      <div className="relative">
        <div className="font-display text-title-md text-ink-primary">{space.name}</div>
        {space.description && (
          <div className="mt-0.5 text-body-sm text-ink-tertiary">{space.description}</div>
        )}
      </div>

      {/* stat chips */}
      <div className="relative flex flex-wrap items-center justify-center gap-1.5">
        <span className="rounded-full bg-white/5 px-2 py-0.5 text-label-md text-ink-secondary tnum">
          {spaceRooms.length} rooms
        </span>
        {voiceRooms > 0 && (
          <span className="flex items-center gap-1 rounded-full bg-voice/15 px-2 py-0.5 text-label-md text-voice">
            <Mic size={11} /> {voiceRooms}
          </span>
        )}
        {liveRooms > 0 && (
          <span className="rounded-full bg-danger/15 px-2 py-0.5 text-label-md text-danger">
            LIVE
          </span>
        )}
        {totalUnread > 0 && (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-label-md tnum",
              mentioned ? "bg-mention/20 text-mention" : "bg-unread/15 text-unread",
            )}
          >
            {totalUnread} unread
          </span>
        )}
      </div>

      {/* AI summary chip */}
      {topSummary && (
        <div className="relative flex items-start gap-1.5 rounded-md bg-ai/8 px-2 py-1 text-body-sm text-ink-secondary">
          <Sparkles size={12} className="mt-0.5 shrink-0 text-ai" />
          <span className="line-clamp-1">{topSummary}</span>
        </div>
      )}
    </motion.button>
  );
}
