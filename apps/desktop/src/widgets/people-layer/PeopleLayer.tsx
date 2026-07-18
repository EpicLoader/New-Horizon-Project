import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Users } from "lucide-react";
import { useUi } from "@/features/ui/uiStore";
import { useWorld } from "@/features/realtime/worldStore";
import { useCamera } from "@/features/canvas/cameraStore";
import { LivingCard } from "@/entities/person/LivingCard";
import { cn } from "@/shared/lib/utils";
import type { PresenceStatus } from "@/shared/types/domain";

const FILTERS: { id: PresenceStatus | "all"; label: string }[] = [
  { id: "all", label: "Everyone" },
  { id: "online", label: "Online" },
  { id: "dnd", label: "Do not disturb" },
  { id: "idle", label: "Idle" },
  { id: "offline", label: "Offline" },
];

/** People layer (⌘\) — a translucent overlay of living cards (docs/03-navigation-system.md). */
export function PeopleLayer() {
  const open = useUi((s) => s.peopleLayerOpen);
  const setPeopleLayer = useUi((s) => s.setPeopleLayer);
  const people = useWorld((s) => s.people);
  const person = useWorld((s) => s.person);
  const rooms = useWorld((s) => s.rooms);
  const enterRoom = useCamera((s) => s.enterRoom);
  const enterSpace = useCamera((s) => s.enterSpace);
  const [filter, setFilter] = useState<PresenceStatus | "all">("all");

  const list = useMemo(() => {
    const others = people.filter((p) => p.id !== "u_self");
    return filter === "all" ? others : others.filter((p) => p.status === filter);
  }, [people, filter]);

  const jumpTo = (personId: string) => {
    const p = person(personId);
    if (!p?.roomId) return;
    const room = rooms.find((r) => r.id === p.roomId);
    if (!room) return;
    enterSpace(room.spaceId);
    enterRoom(room.id);
    setPeopleLayer(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-0 z-40 flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setPeopleLayer(false)}
        >
          <div className="absolute inset-0 bg-void/40 backdrop-blur-sm" />
          <motion.aside
            initial={{ x: 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 60, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex h-full w-[min(380px,92vw)] flex-col border-l border-white/10 bg-deep/85 backdrop-blur-glass lit-edge"
          >
            <div className="flex items-center gap-2 border-b border-white/8 px-4 py-4">
              <Users size={16} className="text-ink-secondary" />
              <span className="font-display text-title-md text-ink-primary">People</span>
              <span className="text-body-sm text-ink-tertiary tnum">{list.length}</span>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setPeopleLayer(false)}
                className="ml-auto grid h-8 w-8 place-items-center rounded-full text-ink-tertiary hover:bg-white/10 hover:text-ink-primary"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 px-4 py-3">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-label-md transition-colors",
                    filter === f.id
                      ? "bg-white/12 text-ink-primary"
                      : "bg-white/5 text-ink-tertiary hover:text-ink-secondary",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-4">
              <motion.div layout className="flex flex-col gap-2">
                {list.map((p) => (
                  <LivingCard key={p.id} person={p} onClick={() => jumpTo(p.id)} />
                ))}
                {list.length === 0 && (
                  <div className="px-4 py-12 text-center text-body-md text-ink-tertiary">
                    No one here.
                  </div>
                )}
              </motion.div>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
