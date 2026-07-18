import { motion } from "framer-motion";
import { MessageSquare, Mic, MonitorUp, FolderKanban, Hash, Sparkles } from "lucide-react";
import type { Room, RoomKind } from "@/shared/types/domain";
import { useWorld } from "@/features/realtime/worldStore";
import { Avatar } from "@/shared/ui/Avatar";
import { cn } from "@/shared/lib/utils";

const KIND_ICON: Record<RoomKind, typeof Hash> = {
  lounge: Hash,
  voice: Mic,
  stream: MonitorUp,
  project: FolderKanban,
  thread: MessageSquare,
};

interface RoomObjectProps {
  room: Room;
  onActivate: () => void;
  onJoinVoice?: () => void;
  index?: number;
}

/**
 * The Living Room object (docs/05-design-system.md#components). A floating glass
 * card that shows life before you enter: occupants, voice, unread, AI summary.
 */
export function RoomObject({ room, onActivate, onJoinVoice, index = 0 }: RoomObjectProps) {
  const person = useWorld((s) => s.person);
  const occupants = room.occupantIds.map((id) => person(id)).filter(Boolean).slice(0, 5);
  const voiceActive = room.voiceParticipantIds.length > 0;
  const Icon = KIND_ICON[room.kind];

  return (
    <motion.button
      type="button"
      layout
      onClick={onActivate}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 260, damping: 26, mass: 1 }}
      className={cn(
        "group relative block w-[260px] overflow-hidden rounded-xl border p-4 text-left",
        "border-white/8 bg-surface/70 lit-edge backdrop-blur-glass",
        "transition-colors hover:border-white/20",
        room.mentioned && "ring-1 ring-mention/40",
        // breathing via CSS (reduced-motion collapses this in globals.css)
        "animate-breathe",
      )}
      style={{ animationDelay: `${(index % 7) * 0.9}s` }}
    >
      {/* accent glow wash driven by the Space accent (via --space-accent) */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-xl opacity-70"
        style={{
          background:
            "radial-gradient(120% 80% at 50% -10%, var(--space-accent-soft), transparent 60%)",
        }}
      />

      {/* voice-active outer ring */}
      {voiceActive && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-xl"
          style={{ border: "1px solid rgba(61,214,140,0.35)" }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <div className="relative">
        {/* header */}
        <div className="flex items-center gap-2">
          <span
            className="grid h-7 w-7 place-items-center rounded-md"
            style={{ background: "var(--space-accent-soft)", color: "var(--space-accent)" }}
          >
            <Icon size={15} strokeWidth={2} />
          </span>
          <span className="flex-1 truncate font-display text-title-md text-ink-primary">
            {room.name}
          </span>
          {room.live && (
            <span className="flex items-center gap-1 rounded-full bg-danger/15 px-2 py-0.5 text-label-md text-danger">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" /> LIVE
            </span>
          )}
        </div>

        {room.topic && (
          <p className="mt-1 truncate text-body-sm text-ink-tertiary">{room.topic}</p>
        )}

        {/* occupants */}
        <div className="mt-3 flex items-center">
          <div className="flex -space-x-2">
            {occupants.map((p) => (
              <div key={p!.id} className="rounded-full ring-2 ring-surface">
                <Avatar person={p!} size={26} showPresence />
              </div>
            ))}
            {room.occupantIds.length > 5 && (
              <div className="grid h-[26px] w-[26px] place-items-center rounded-full bg-surface-raised text-label-md text-ink-secondary ring-2 ring-surface tnum">
                +{room.occupantIds.length - 5}
              </div>
            )}
          </div>
          {room.occupantIds.length === 0 && (
            <span className="text-body-sm text-ink-tertiary">empty</span>
          )}
          <div className="ml-auto flex items-center gap-2">
            {voiceActive && (
              <motion.span
                className="flex items-center gap-1 text-label-md text-voice"
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              >
                <Mic size={12} /> {room.voiceParticipantIds.length}
              </motion.span>
            )}
            {room.unread > 0 && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-label-md tnum",
                  room.mentioned ? "bg-mention/20 text-mention" : "bg-unread/15 text-unread",
                )}
              >
                {room.unread}
              </span>
            )}
          </div>
        </div>

        {/* AI summary chip */}
        {room.aiSummary && (
          <div className="mt-3 flex items-start gap-1.5 rounded-md bg-ai/8 px-2 py-1.5 text-body-sm text-ink-secondary">
            <Sparkles size={13} className="mt-0.5 shrink-0 text-ai" />
            <span className="line-clamp-2">{room.aiSummary}</span>
          </div>
        )}

        {/* typing indicator */}
        {room.typingIds.length > 0 && (
          <div className="mt-2 flex items-center gap-1.5 text-body-sm text-ink-tertiary">
            <span className="flex gap-0.5">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-1 w-1 rounded-full bg-unread"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: i * 0.18 }}
                />
              ))}
            </span>
            {(() => {
              const name = person(room.typingIds[0]!)?.displayName ?? "Someone";
              return room.typingIds.length > 1
                ? `${room.typingIds.length} people typing`
                : `${name} typing`;
            })()}
          </div>
        )}

        {/* voice join affordance */}
        {voiceActive && onJoinVoice && (
          <div className="mt-3">
            <motion.button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onJoinVoice();
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-voice/15 py-1.5 text-label-md text-voice transition-colors hover:bg-voice/25"
            >
              <Mic size={13} /> Join voice
            </motion.button>
          </div>
        )}
      </div>
    </motion.button>
  );
}
