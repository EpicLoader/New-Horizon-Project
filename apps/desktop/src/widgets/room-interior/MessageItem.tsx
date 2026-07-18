import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SmilePlus, Reply, Sparkles, Pencil, Trash2 } from "lucide-react";
import type { Message } from "@/shared/types/domain";
import { useWorld } from "@/features/realtime/worldStore";
import { Avatar } from "@/shared/ui/Avatar";
import { clockTime, cn } from "@/shared/lib/utils";

const QUICK_REACTIONS = ["👍", "✨", "🔥", "❤️", "🚀", "👀"];

interface MessageItemProps {
  message: Message;
  showHeader: boolean;
  onReply?: () => void;
}

export function MessageItem({ message, showHeader, onReply }: MessageItemProps) {
  const author = useWorld((s) => s.person(message.authorId));
  const toggleReaction = useWorld((s) => s.toggleReaction);
  const deleteMessage = useWorld((s) => s.deleteMessage);
  const isSelf = message.authorId === "u_self";
  const [reactionOpen, setReactionOpen] = useState(false);

  if (!author) return null;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 400, damping: 32 }}
      className={cn("group relative flex gap-3 px-4 py-1", showHeader && "mt-3")}
    >
      {/* avatar — person-anchored (P1) */}
      <div className="w-10 shrink-0 pt-0.5">
        {showHeader && <Avatar person={author} size={40} showPresence />}
      </div>

      <div className="min-w-0 flex-1">
        {showHeader && (
          <div className="flex items-baseline gap-2">
            <span className="font-semibold text-ink-primary">{author.displayName}</span>
            {message.aiAssisted && (
              <span className="flex items-center gap-0.5 rounded bg-ai/10 px-1 text-label-md text-ai">
                <Sparkles size={10} /> AI
              </span>
            )}
            <span className="text-mono-sm text-ink-tertiary tnum" title={new Date(message.createdAt).toLocaleString()}>
              {clockTime(message.createdAt)}
            </span>
          </div>
        )}

        <div
          className={cn(
            "whitespace-pre-wrap break-words text-body-md text-ink-primary/95",
            message.editedAt && "after:ml-1 after:text-mono-sm after:text-ink-tertiary after:content-['(edited)']",
          )}
        >
          {message.content}
        </div>

        {/* reactions */}
        {message.reactions.length > 0 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {message.reactions.map((r) => (
              <motion.button
                key={r.emoji}
                type="button"
                layout
                whileTap={{ scale: 0.9 }}
                onClick={() => toggleReaction(message.id, "u_self", r.emoji)}
                className={cn(
                  "flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-body-sm tnum",
                  r.userIds.includes("u_self")
                    ? "border-ai/40 bg-ai/15 text-ink-primary"
                    : "border-white/8 bg-white/5 text-ink-secondary hover:border-white/15",
                )}
              >
                <span>{r.emoji}</span>
                <span>{r.userIds.length}</span>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* hover actions */}
      <div className="absolute -top-3 right-4 opacity-0 transition-opacity group-hover:opacity-100">
        <div className="flex items-center gap-0.5 rounded-full border border-white/10 bg-surface/90 p-0.5 backdrop-blur-glass lit-edge">
          <AnimatePresence>
            {reactionOpen && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: "auto", opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                className="flex items-center gap-0.5 overflow-hidden"
              >
                {QUICK_REACTIONS.map((e) => (
                  <motion.button
                    key={e}
                    type="button"
                    whileHover={{ scale: 1.25, y: -2 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => {
                      toggleReaction(message.id, "u_self", e);
                      setReactionOpen(false);
                    }}
                    className="grid h-7 w-7 place-items-center rounded-full hover:bg-white/10"
                  >
                    {e}
                  </motion.button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
          <ActionBtn label="React" onClick={() => setReactionOpen((v) => !v)} active={reactionOpen}>
            <SmilePlus size={15} />
          </ActionBtn>
          <ActionBtn label="Reply" onClick={onReply}>
            <Reply size={15} />
          </ActionBtn>
          <ActionBtn label="Ask AI" onClick={() => {}}>
            <Sparkles size={15} />
          </ActionBtn>
          {isSelf && (
            <>
              <ActionBtn label="Edit" onClick={() => {}}>
                <Pencil size={15} />
              </ActionBtn>
              <ActionBtn label="Delete" danger onClick={() => deleteMessage(message.id)}>
                <Trash2 size={15} />
              </ActionBtn>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function ActionBtn({
  children,
  label,
  onClick,
  danger,
  active,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  danger?: boolean;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "grid h-7 w-7 place-items-center rounded-full text-ink-tertiary transition-colors hover:bg-white/10",
        danger && "hover:text-danger",
        active && "bg-white/10 text-ink-primary",
      )}
    >
      {children}
    </button>
  );
}
