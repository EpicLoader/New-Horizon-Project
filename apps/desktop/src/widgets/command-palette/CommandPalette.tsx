import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Sparkles,
  Mic,
  ArrowRight,
  CornerDownLeft,
  Hash,
  FolderKanban,
  Users,
} from "lucide-react";
import { useUi } from "@/features/ui/uiStore";
import { useCamera } from "@/features/canvas/cameraStore";
import { useWorld } from "@/features/realtime/worldStore";
import { Avatar } from "@/shared/ui/Avatar";
import { Kbd } from "@/shared/ui/Kbd";
import { cn } from "@/shared/lib/utils";
import type { Room, Space, Person } from "@/shared/types/domain";

interface Item {
  id: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  group: string;
  run: () => void;
}

/** Raycast-style command palette (docs/03-navigation-system.md, docs/09-ai-ux.md). */
export function CommandPalette() {
  const open = useUi((s) => s.paletteOpen);
  const setPalette = useUi((s) => s.setPalette);
  const enterSpace = useCamera((s) => s.enterSpace);
  const enterRoom = useCamera((s) => s.enterRoom);
  const spaces = useWorld((s) => s.spaces);
  const rooms = useWorld((s) => s.rooms);
  const people = useWorld((s) => s.people);
  const joinVoice = useWorld((s) => s.joinVoice);
  const setSelfInVoice = useUi((s) => s.setSelfInVoice);

  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const isAi = q.startsWith(">") || /^(summarize|translate|find|join|create|new|start|what)/i.test(q);
    const base: Item[] = [];

    // AI command (natural language)
    if (isAi && q.trim().length > 1) {
      base.push({
        id: "ai",
        label: `Ask AI: ${q.replace(/^>/, "").trim()}`,
        hint: "AI",
        group: "AI",
        icon: <Sparkles size={16} className="text-ai" />,
        run: () => {
          // Phase 0: best-effort resolution of common NL commands
          const lower = q.toLowerCase();
          const joinRoom = rooms.find((r) => lower.includes(r.name.toLowerCase()));
          if (lower.includes("voice") && joinRoom) {
            joinVoice(joinRoom.id, "u_self");
            setSelfInVoice(true);
            enterRoom(joinRoom.id);
          } else if (lower.includes("summarize")) {
            const target = rooms.find((r) => lower.includes(r.name.toLowerCase())) ?? rooms[0];
            if (target) enterRoom(target.id);
          }
          setPalette(false);
        },
      });
    }

    // Rooms
    rooms.forEach((r: Room) => {
      base.push({
        id: `room:${r.id}`,
        label: r.name,
        hint: spaces.find((s) => s.id === r.spaceId)?.name,
        group: "Rooms",
        icon: <Hash size={15} className="text-ink-tertiary" />,
        run: () => {
          enterSpace(r.spaceId);
          enterRoom(r.id);
          setPalette(false);
        },
      });
      if (r.voiceParticipantIds.length > 0) {
        base.push({
          id: `voice:${r.id}`,
          label: `Join voice in ${r.name}`,
          hint: `${r.voiceParticipantIds.length} live`,
          group: "Voice",
          icon: <Mic size={15} className="text-voice" />,
          run: () => {
            joinVoice(r.id, "u_self");
            setSelfInVoice(true);
            enterRoom(r.id);
            setPalette(false);
          },
        });
      }
    });

    // Spaces
    spaces.forEach((s: Space) => {
      base.push({
        id: `space:${s.id}`,
        label: s.name,
        hint: s.description,
        group: "Spaces",
        icon: <FolderKanban size={15} className="text-ink-tertiary" />,
        run: () => {
          enterSpace(s.id);
          setPalette(false);
        },
      });
    });

    // People
    people.forEach((p: Person) => {
      if (p.id === "u_self") return;
      base.push({
        id: `person:${p.id}`,
        label: p.displayName,
        hint: `@${p.username}`,
        group: "People",
        icon: <Avatar person={p} size={18} />,
        run: () => {
          setPalette(false);
        },
      });
    });

    // AI actions (static)
    base.push({
      id: "ai-summarize",
      label: "Summarize current room",
      hint: "AI",
      group: "AI",
      icon: <Sparkles size={15} className="text-ai" />,
      run: () => setPalette(false),
    });
    base.push({
      id: "ai-search",
      label: "Smart search across conversations",
      hint: "AI",
      group: "AI",
      icon: <Users size={15} className="text-ai" />,
      run: () => setPalette(false),
    });

    return base;
  }, [q, rooms, spaces, people, enterSpace, enterRoom, joinVoice, setSelfInVoice, setPalette]);

  const filtered = useMemo(() => {
    const query = q.replace(/^>/, "").trim().toLowerCase();
    if (!query) return items.slice(0, 12);
    return items
      .filter((it) => (it.label + " " + (it.hint ?? "") + " " + it.group).toLowerCase().includes(query))
      .slice(0, 20);
  }, [items, q]);

  useEffect(() => setActive(0), [q]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setPalette(false);
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[active]?.run();
    }
  };

  // group rendered items
  let lastGroup = "";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="absolute inset-0 z-50 flex items-start justify-center pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setPalette(false)}
        >
          <div className="absolute inset-0 bg-void/60 backdrop-blur-sm" />
          <motion.div
            initial={{ y: -16, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -16, scale: 0.97, opacity: 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-[min(640px,92vw)] overflow-hidden rounded-xl border border-white/10 bg-deep/90 shadow-float lit-edge backdrop-blur-glass"
          >
            {/* input */}
            <div className="flex items-center gap-3 border-b border-white/8 px-4 py-3">
              {q.startsWith(">") || /^(summarize|translate|find|join|create|new|start|what)/i.test(q) ? (
                <Sparkles size={18} className="text-ai" />
              ) : (
                <Search size={18} className="text-ink-tertiary" />
              )}
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKey}
                placeholder="Search rooms, people, files — or type a command: summarize, join voice in…"
                className="flex-1 bg-transparent text-body-md text-ink-primary placeholder:text-ink-tertiary focus:outline-none"
              />
              <Kbd>esc</Kbd>
            </div>

            {/* results */}
            <div className="max-h-[52vh] overflow-y-auto py-2">
              {filtered.length === 0 && (
                <div className="px-4 py-8 text-center text-body-md text-ink-tertiary">
                  No matches. Try “summarize Design Lounge” or “join voice”.
                </div>
              )}
              {filtered.map((it, i) => {
                const showGroup = it.group !== lastGroup;
                lastGroup = it.group;
                const isActive = i === active;
                return (
                  <div key={it.id}>
                    {showGroup && (
                      <div className="px-4 pb-1 pt-3 text-label-md text-ink-tertiary">
                        {it.group}
                      </div>
                    )}
                    <button
                      type="button"
                      onMouseEnter={() => setActive(i)}
                      onClick={() => it.run()}
                      className={cn(
                        "flex w-full items-center gap-3 px-4 py-2 text-left transition-colors",
                        isActive ? "bg-white/8" : "hover:bg-white/5",
                      )}
                    >
                      <span className="grid h-7 w-7 place-items-center rounded-md bg-white/5">
                        {it.icon}
                      </span>
                      <span className="flex-1 truncate text-body-md text-ink-primary">
                        {it.label}
                      </span>
                      {it.hint && (
                        <span className="truncate text-body-sm text-ink-tertiary">{it.hint}</span>
                      )}
                      {isActive && <ArrowRight size={14} className="text-ink-tertiary" />}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* footer */}
            <div className="flex items-center gap-4 border-t border-white/8 px-4 py-2 text-mono-sm text-ink-tertiary">
              <span className="flex items-center gap-1"><CornerDownLeft size={11} /> open</span>
              <span className="flex items-center gap-1">↑↓ navigate</span>
              <span className="flex items-center gap-1"><Sparkles size={11} className="text-ai" /> type <code className="rounded bg-white/10 px-1">&gt;</code> for AI</span>
              <span className="ml-auto">{filtered.length} results</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
