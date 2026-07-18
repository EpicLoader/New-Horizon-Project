import { useMemo } from "react";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { useWorld } from "@/features/realtime/worldStore";
import { useCamera } from "@/features/canvas/cameraStore";
import { RoomObject } from "@/entities/room/RoomObject";
import { layoutRooms } from "@/features/canvas/layout";
import { useElementSize } from "@/shared/lib/useSize";
import { shortId } from "@/shared/lib/utils";
import type { Room } from "@/shared/types/domain";

/** Level 1 — a Space: its Living Rooms arranged in a living cluster. */
export function SpaceView({ spaceId }: { spaceId: string }) {
  const space = useWorld((s) => s.space(spaceId));
  const allRooms = useWorld((s) => s.rooms);
  const rooms = useMemo(
    () => allRooms.filter((r) => r.spaceId === spaceId),
    [allRooms, spaceId],
  );
  const enterRoom = useCamera((s) => s.enterRoom);
  const { ref, size } = useElementSize<HTMLDivElement>();

  const positioned = useMemo(
    () => (size.width ? layoutRooms(rooms, size) : []),
    [rooms, size],
  );

  if (!space) return null;

  const createRoom = () => {
    const name = window.prompt("Room name?", "New Room");
    if (!name) return;
    const newRoom: Room = {
      id: shortId(),
      spaceId,
      name,
      kind: "lounge",
      unread: 0,
      mentioned: false,
      occupantIds: [],
      voiceParticipantIds: [],
      typingIds: [],
      live: false,
    };
    useWorld.setState((s) => ({ rooms: [...s.rooms, newRoom] }));
  };

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden space-wash">
      <div className="relative h-full w-full">
        {positioned.map(({ room, x, y }, i) => (
          <motion.div
            key={room.id}
            className="absolute"
            initial={{ opacity: 0, scale: 0.86, x, y }}
            animate={{ opacity: 1, scale: 1, x, y }}
            exit={{ opacity: 0, scale: 0.9, filter: "blur(8px)" }}
            transition={{ type: "spring", stiffness: 140, damping: 24, delay: i * 0.05 }}
          >
            <RoomObject
              room={room}
              index={i}
              onActivate={() => enterRoom(room.id)}
            />
          </motion.div>
        ))}
      </div>

      {/* new-room affordance — double-click canvas or button */}
      <motion.button
        type="button"
        onClick={createRoom}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        className="absolute bottom-8 right-8 flex items-center gap-2 rounded-full border border-white/10 bg-surface/70 px-4 py-2.5 text-body-md text-ink-secondary backdrop-blur-glass lit-edge hover:text-ink-primary"
      >
        <Plus size={16} /> New room
      </motion.button>

      {/* hint */}
      <div className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 text-center">
        <div className="font-display text-display-lg text-ink-primary/90">{space.name}</div>
        <div className="mt-1 text-body-sm text-ink-tertiary">
          {rooms.length} living rooms · click to enter, or press <kbd className="rounded bg-white/5 px-1">⌘K</kbd>
        </div>
      </div>
    </div>
  );
}
