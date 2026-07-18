import { motion } from "framer-motion";
import { Mic, MicOff, PhoneOff, Video, MonitorUp } from "lucide-react";
import type { Person } from "@/shared/types/domain";
import { useWorld } from "@/features/realtime/worldStore";
import { useUi } from "@/features/ui/uiStore";
import { Avatar } from "@/shared/ui/Avatar";
import { cn } from "@/shared/lib/utils";

/**
 * VoiceRing (docs/05-design-system.md#components, docs/08-voice-ux.md).
 * Participants' avatars orbit a soft core of light; speaking emits light,
 * idle dims. One click to join/leave. No call window — voice is ambient.
 */
export function VoiceRing({ roomId }: { roomId: string }) {
  const room = useWorld((s) => s.room(roomId));
  const person = useWorld((s) => s.person);
  const voice = useWorld((s) => s.voice);
  const joinVoice = useWorld((s) => s.joinVoice);
  const leaveVoice = useWorld((s) => s.leaveVoice);
  const setSelfInVoice = useUi((s) => s.setSelfInVoice);
  const selfInVoice = useUi((s) => s.selfInVoice);

  if (!room) return null;

  const isThisRoom = voice.roomId === roomId;
  const participantIds = isThisRoom ? voice.participantIds : room.voiceParticipantIds;
  const speakingIds = isThisRoom ? voice.speakingIds : [];
  const mutedIds = isThisRoom ? voice.mutedIds : [];
  const inVoiceHere = selfInVoice && isThisRoom;

  const participants = participantIds.map((id) => person(id)).filter(Boolean) as Person[];
  if (participants.length === 0 && !inVoiceHere) return null;

  // include self orb if in voice here but not yet in participant list (optimistic)
  const shown = inVoiceHere && !participantIds.includes("u_self")
    ? [person("u_self")!, ...participants]
    : participants;

  const RADIUS = Math.min(120, 60 + shown.length * 14);
  const SIZE = (RADIUS + 36) * 2;

  const join = () => {
    joinVoice(roomId, "u_self");
    setSelfInVoice(true);
  };
  const leave = () => {
    leaveVoice("u_self");
    setSelfInVoice(false);
  };

  return (
    <div className="flex flex-col items-center gap-3 pt-4">
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        {/* core light */}
        <motion.div
          aria-hidden
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: RADIUS * 0.7,
            height: RADIUS * 0.7,
            background:
              "radial-gradient(circle, color-mix(in oklab, var(--space-accent) 40%, transparent), transparent 70%)",
          }}
          animate={{ scale: [1, 1.08, 1], opacity: [0.6, 0.9, 0.6] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* orbit ring */}
        <motion.div
          aria-hidden
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border"
          style={{ width: RADIUS * 2, height: RADIUS * 2, borderColor: "rgba(255,255,255,0.08)" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        />

        {/* participants positioned around the orbit */}
        {shown.map((p, i) => {
          const angle = (i / Math.max(1, shown.length)) * Math.PI * 2 - Math.PI / 2;
          const cx = SIZE / 2 + Math.cos(angle) * RADIUS;
          const cy = SIZE / 2 + Math.sin(angle) * RADIUS;
          const speaking = speakingIds.includes(p.id);
          const muted = mutedIds.includes(p.id);
          return (
            <motion.div
              key={p.id}
              className="absolute"
              style={{ left: cx - 22, top: cy - 22 }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 22, delay: i * 0.05 }}
            >
              <div className="relative">
                <Avatar
                  person={p}
                  size={44}
                  ring={speaking ? "speaking" : "voice"}
                  showPresence
                />
                {/* speaking light halo */}
                {speaking && (
                  <motion.span
                    aria-hidden
                    className="absolute inset-0 rounded-full"
                    style={{ boxShadow: "0 0 24px rgba(61,214,140,0.6)" }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 0.8, repeat: Infinity }}
                  />
                )}
                {muted && (
                  <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-danger/90 text-white">
                    <MicOff size={11} />
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}

        {/* center join/leave control */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          {inVoiceHere ? (
            <button
              type="button"
              onClick={leave}
              aria-label="Leave voice"
              title="Leave voice"
              className="grid h-11 w-11 place-items-center rounded-full bg-danger/15 text-danger backdrop-blur-glass transition-colors hover:bg-danger/30"
            >
              <PhoneOff size={18} />
            </button>
          ) : (
            <button
              type="button"
              onClick={join}
              aria-label="Join voice"
              title="Join voice"
              className="grid h-11 w-11 place-items-center rounded-full bg-voice/15 text-voice backdrop-blur-glass transition-colors hover:bg-voice/30"
            >
              <Mic size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 text-label-md text-ink-secondary">
        <span className="tnum">{shown.length} in voice</span>
        {inVoiceHere && (
          <>
            <VoiceCtl label="mute" icon={<MicOff size={13} />} />
            <VoiceCtl label="camera" icon={<Video size={13} />} />
            <VoiceCtl label="share" icon={<MonitorUp size={13} />} />
          </>
        )}
      </div>
    </div>
  );
}

function VoiceCtl({ label, icon }: { label: string; icon: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "grid h-7 w-7 place-items-center rounded-full text-ink-tertiary transition-colors hover:bg-white/10 hover:text-ink-primary",
      )}
    >
      {icon}
    </button>
  );
}
