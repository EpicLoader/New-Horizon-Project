import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useCamera } from "@/features/canvas/cameraStore";
import { useWorld } from "@/features/realtime/worldStore";
import { useUi } from "@/features/ui/uiStore";
import { applySpaceAccent } from "@/shared/lib/accent";
import { Constellation } from "./Constellation";
import { SpaceView } from "./SpaceView";
import { RoomInterior } from "@/widgets/room-interior/RoomInterior";

/**
 * The spatial canvas (docs/03-navigation-system.md). Renders one of three zoom
 * levels with a depth transition (siblings blur + recede, selected opens).
 * Applies the active Space's accent as CSS vars so every surface inherits its light.
 */
export function Canvas() {
  const level = useCamera((s) => s.level);
  const spaceId = useCamera((s) => s.spaceId);
  const roomId = useCamera((s) => s.roomId);
  const markRead = useWorld((s) => s.markRead);
  const globalAccent = useUi((s) => s.globalAccent);

  const activeSpace = useWorld((s) => (spaceId ? s.space(spaceId) : undefined));
  const accent = activeSpace?.accent ?? globalAccent;

  // inject accent on the canvas root → every child inherits --space-accent
  useEffect(() => {
    const el = document.getElementById("nexus-canvas-root");
    applySpaceAccent(el, accent);
  }, [accent]);

  // mark a room read when entered
  useEffect(() => {
    if (level === 2 && roomId) markRead(roomId);
  }, [level, roomId, markRead]);

  const key = level === 0 ? "L0" : level === 1 ? `L1:${spaceId}` : `L2:${roomId}`;

  return (
    <div id="nexus-canvas-root" className="relative h-full w-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={key}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 0.96, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, scale: 1.04, filter: "blur(12px)" }}
          transition={{ type: "spring", stiffness: 130, damping: 26, mass: 1.1 }}
        >
          {level === 0 && <Constellation />}
          {level === 1 && spaceId && <SpaceView spaceId={spaceId} />}
          {level === 2 && roomId && <RoomInterior roomId={roomId} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
