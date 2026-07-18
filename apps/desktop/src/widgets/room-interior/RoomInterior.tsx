import { motion } from "framer-motion";
import { useWorld } from "@/features/realtime/worldStore";
import { SummaryBanner } from "./SummaryBanner";
import { VoiceRing } from "./VoiceRing";
import { MessageRiver } from "./MessageRiver";
import { Composer } from "./Composer";

/**
 * Level 2 — the Room interior (docs/07-layouts.md#desktop). The room "opens" to
 * fill the viewport: AI banner (on catch-up), voice ring (ambient), message river
 * (dominant), composer (floating). Chat docks to a rail only when a stream is live.
 */
export function RoomInterior({ roomId }: { roomId: string }) {
  const room = useWorld((s) => s.room(roomId));
  const sharing = useWorld((s) => s.room(roomId)?.sharingId);

  if (!room) return null;

  const hasVoice = room.voiceParticipantIds.length > 0;
  const layout = sharing ? "rail" : "stacked";

  return (
    <motion.div
      className="flex h-full w-full"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {layout === "rail" && <MediaStage roomId={roomId} />}

      <div className="flex h-full min-w-0 flex-1 flex-col">
        <SummaryBanner room={room} />

        {hasVoice && (
          <div className="px-4">
            <VoiceRing roomId={roomId} />
          </div>
        )}

        <MessageRiver roomId={roomId} />

        <Composer roomId={roomId} />
      </div>
    </motion.div>
  );
}

/** MediaStage — screen share / video centerpiece (docs/05-design-system.md). */
function MediaStage({ roomId }: { roomId: string }) {
  const room = useWorld((s) => s.room(roomId));
  const person = useWorld((s) => s.person);
  const sharer = room?.sharingId ? person(room.sharingId) : undefined;
  return (
    <motion.aside
      initial={{ x: -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -40, opacity: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 28 }}
      className="hidden w-[42%] min-w-[360px] flex-col p-4 lg:flex"
    >
      <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-black/40 lit-edge">
        {/* simulated share surface */}
        <div
          className="absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(80% 60% at 50% 40%, var(--space-accent-soft), transparent 70%), repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0 12px, transparent 12px 24px)",
          }}
        />
        <div className="relative text-center">
          <div className="font-display text-display-lg text-ink-primary/90">
            {sharer?.displayName ?? "Someone"} is sharing
          </div>
          <div className="mt-1 text-body-md text-ink-tertiary">screen share · live</div>
        </div>
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-danger/15 px-2 py-0.5 text-label-md text-danger">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-danger" /> LIVE
        </span>
      </div>
    </motion.aside>
  );
}
