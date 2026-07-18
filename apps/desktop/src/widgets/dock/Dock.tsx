import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  MicOff,
  Headphones,
  MonitorUp,
  Video,
  Sparkles,
  Users,
  LayoutGrid,
} from "lucide-react";
import { useUi } from "@/features/ui/uiStore";
import { useCamera } from "@/features/canvas/cameraStore";
import { useWorld } from "@/features/realtime/worldStore";
import { IconButton } from "@/shared/ui/IconButton";
import { Avatar } from "@/shared/ui/Avatar";

/** Floating auto-hiding dock (docs/03-navigation-system.md, docs/07-layouts.md). */
export function Dock() {
  const visible = useUi((s) => s.dockVisible);
  const setDockVisible = useUi((s) => s.setDockVisible);
  const togglePeopleLayer = useUi((s) => s.togglePeopleLayer);
  const togglePalette = useUi((s) => s.togglePalette);

  const selfMuted = useUi((s) => s.selfMuted);
  const setSelfMuted = useUi((s) => s.setSelfMuted);
  const selfDeafened = useUi((s) => s.selfDeafened);
  const setSelfDeafened = useUi((s) => s.setSelfDeafened);
  const selfSharing = useUi((s) => s.selfSharing);
  const setSelfSharing = useUi((s) => s.setSelfSharing);
  const selfCamera = useUi((s) => s.selfCamera);
  const setSelfCamera = useUi((s) => s.setSelfCamera);
  const selfInVoice = useUi((s) => s.selfInVoice);

  const level = useCamera((s) => s.level);
  const setLevel = useCamera((s) => s.setLevel);
  const self = useWorld((s) => s.person("u_self"));

  return (
    <div
      className="absolute inset-x-0 bottom-0 z-30 flex h-24 items-end justify-center"
      onMouseEnter={() => setDockVisible(true)}
    >
      <AnimatePresence>
        {visible && (
          <motion.div
            initial={{ y: 24, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="mb-4 flex items-center gap-1 rounded-full border border-white/10 bg-surface/70 p-1.5 backdrop-blur-glass lit-edge shadow-float"
            onMouseLeave={() => setDockVisible(false)}
          >
            {/* self orb */}
            {self && (
              <div className="flex items-center gap-2 rounded-full bg-white/5 py-1 pl-1 pr-3">
                <Avatar person={self} size={32} showPresence />
                <div className="text-left leading-tight">
                  <div className="text-label-md text-ink-primary">{self.displayName}</div>
                  <div className="text-mono-sm text-ink-tertiary">
                    {selfInVoice ? "in voice" : "online"}
                  </div>
                </div>
              </div>
            )}

            <div className="mx-1 h-8 w-px bg-white/8" />

            <IconButton
              icon={selfMuted ? <MicOff size={18} /> : <Mic size={18} />}
              label={selfMuted ? "Unmute" : "Mute"}
              active={selfMuted}
              danger={selfMuted}
              onClick={() => setSelfMuted(!selfMuted)}
            />
            <IconButton
              icon={<Headphones size={18} />}
              label={selfDeafened ? "Undeafen" : "Deafen"}
              active={selfDeafened}
              onClick={() => setSelfDeafened(!selfDeafened)}
            />
            <IconButton
              icon={<Video size={18} />}
              label="Camera"
              active={selfCamera}
              onClick={() => setSelfCamera(!selfCamera)}
            />
            <IconButton
              icon={<MonitorUp size={18} />}
              label="Share screen"
              active={selfSharing}
              onClick={() => setSelfSharing(!selfSharing)}
            />

            <div className="mx-1 h-8 w-px bg-white/8" />

            <IconButton
              icon={<Sparkles size={18} />}
              label="Ask AI (⌘K)"
              onClick={() => togglePalette()}
            />
            <IconButton
              icon={<Users size={18} />}
              label="People (⌘\\)"
              onClick={() => togglePeopleLayer()}
            />
            <IconButton
              icon={<LayoutGrid size={18} />}
              label={level === 0 ? "Home" : "Home (⌘1)"}
              onClick={() => setLevel(0)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* idle hint — a subtle handle that reveals the dock */}
      {!visible && (
        <motion.button
          type="button"
          aria-label="Show controls"
          onClick={() => setDockVisible(true)}
          className="mb-3 h-1.5 w-16 rounded-full bg-white/15 hover:bg-white/30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
        />
      )}
    </div>
  );
}
