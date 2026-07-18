import { motion } from "framer-motion";
import { Search, Bell, ChevronRight } from "lucide-react";
import { useCamera } from "@/features/canvas/cameraStore";
import { useWorld } from "@/features/realtime/worldStore";
import { useUi } from "@/features/ui/uiStore";
import { Avatar } from "@/shared/ui/Avatar";
import { Kbd } from "@/shared/ui/Kbd";

/** Minimal top bar: breadcrumb (zoom-out nav) + palette trigger + self orb. */
export function TopBar() {
  const level = useCamera((s) => s.level);
  const spaceId = useCamera((s) => s.spaceId);
  const roomId = useCamera((s) => s.roomId);
  const back = useCamera((s) => s.back);
  const setLevel = useCamera((s) => s.setLevel);
  const space = useWorld((s) => (spaceId ? s.space(spaceId) : undefined));
  const room = useWorld((s) => (roomId ? s.room(roomId) : undefined));
  const togglePalette = useUi((s) => s.togglePalette);
  const self = useWorld((s) => s.person("u_self"));

  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
      className="absolute inset-x-0 top-0 z-30 flex items-center gap-3 px-4 py-3"
    >
      <div className="draggable flex flex-1 items-center gap-1">
        <button
          type="button"
          onClick={() => setLevel(0)}
          className="rounded-md px-2 py-1 font-display text-body-md font-bold text-ink-primary hover:bg-white/5 no-drag"
        >
          Nexus
        </button>

        {level >= 1 && space && (
          <>
            <Crumb />
            <button
              type="button"
              onClick={() => setLevel(1)}
              className="rounded-md px-2 py-1 text-body-md text-ink-secondary hover:bg-white/5 no-drag"
            >
              {space.name}
            </button>
          </>
        )}
        {level === 2 && room && (
          <>
            <Crumb />
            <span className="rounded-md px-2 py-1 text-body-md text-ink-primary no-drag">
              {room.name}
            </span>
          </>
        )}
      </div>

      {/* palette trigger */}
      <button
        type="button"
        onClick={() => togglePalette()}
        className="no-drag flex items-center gap-2 rounded-full border border-white/10 bg-surface/60 px-3 py-1.5 text-body-sm text-ink-tertiary backdrop-blur-glass lit-edge hover:border-white/20 hover:text-ink-secondary"
      >
        <Search size={14} />
        <span className="hidden sm:inline">Search & command</span>
        <Kbd>⌘K</Kbd>
      </button>

      {/* notifications */}
      <button
        type="button"
        aria-label="Notifications"
        className="no-drag grid h-9 w-9 place-items-center rounded-full text-ink-tertiary hover:bg-white/5 hover:text-ink-primary"
      >
        <Bell size={17} />
      </button>

      {/* self orb — presence picker */}
      {self && (
        <button
          type="button"
          aria-label="Your profile"
          className="no-drag rounded-full"
          onClick={() => useUi.getState().setDockVisible(true)}
        >
          <Avatar person={self} size={32} showPresence />
        </button>
      )}

      {/* back affordance when nested */}
      {level > 0 && (
        <button
          type="button"
          onClick={back}
          className="no-drag grid h-9 w-9 place-items-center rounded-full text-ink-tertiary hover:bg-white/5 hover:text-ink-primary"
          aria-label="Back"
        >
          <ChevronRight size={16} className="rotate-180" />
        </button>
      )}
    </motion.div>
  );
}

function Crumb() {
  return <ChevronRight size={14} className="text-ink-tertiary" />;
}
