import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, ArrowDown } from "lucide-react";
import type { Room } from "@/shared/types/domain";
import { useWorld } from "@/features/realtime/worldStore";

/**
 * AI catch-up banner (docs/05-design-system.md, docs/09-ai-ux.md). Shows on room
 * entry when there's unread, with jump-to-message affordances. Dismissible.
 */
export function SummaryBanner({ room }: { room: Room }) {
  const [open, setOpen] = useState(room.unread > 0 || room.mentioned);
  const allMessages = useWorld((s) => s.messages);
  const messages = useMemo(
    () => allMessages.filter((m) => m.roomId === room.id).slice(-3),
    [allMessages, room.id],
  );

  if (!room.aiSummary) return null;

  // synthesize a few "jump" targets from recent messages
  const targets = messages;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -12, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -12, height: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="mx-4 mt-3 overflow-hidden"
        >
          <div className="flex items-start gap-3 rounded-xl border border-ai/20 bg-ai/8 p-3 backdrop-blur-glass lit-edge">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ai/20 text-ai">
              <Sparkles size={14} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-label-md font-semibold text-ai">While you were away</span>
                {room.mentioned && (
                  <span className="rounded-full bg-mention/20 px-1.5 py-0.5 text-label-md text-mention">
                    mentioned
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-body-md text-ink-secondary">{room.aiSummary}</p>
              {targets.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {targets.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="flex items-center gap-1 rounded-full bg-white/5 px-2 py-1 text-label-md text-ink-tertiary hover:bg-white/10 hover:text-ink-secondary"
                    >
                      <ArrowDown size={11} /> jump
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              aria-label="Dismiss summary"
              onClick={() => setOpen(false)}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-ink-tertiary hover:bg-white/10 hover:text-ink-primary"
            >
              <X size={14} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
