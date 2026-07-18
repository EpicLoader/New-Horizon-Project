import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Sparkles, Wand2, Languages, Scissors, Smile } from "lucide-react";
import { useWorld } from "@/features/realtime/worldStore";
import { useUi } from "@/features/ui/uiStore";
import { Kbd } from "@/shared/ui/Kbd";
import { cn } from "@/shared/lib/utils";

const AI_ACTIONS = [
  { id: "rewrite", label: "Rewrite", icon: Wand2 },
  { id: "shorten", label: "Shorten", icon: Scissors },
  { id: "translate", label: "Translate", icon: Languages },
  { id: "friendly", label: "Make friendly", icon: Sparkles },
] as const;

export function Composer({ roomId }: { roomId: string }) {
  const [value, setValue] = useState("");
  const [aiOpen, setAiOpen] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const sendMessage = useWorld((s) => s.sendMessage);
  const setTyping = useWorld((s) => s.setTyping);
  const selfCamera = useUi((s) => s.selfCamera);

  const send = () => {
    if (!value.trim()) return;
    sendMessage(roomId, "u_self", value);
    setValue("");
    setTyping(roomId, "u_self", false);
    inputRef.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      send();
    }
  };

  const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    setTyping(roomId, "u_self", e.target.value.length > 0);
  };

  const runAi = (action: string) => {
    // Phase 0: simulate AI rewrite. Phase 4: calls /ai via nexus-ai.
    const v = value.trim();
    if (!v) return;
    let out = v;
    if (action === "shorten") out = v.split(/\s+/).slice(0, 6).join(" ") + "…";
    else if (action === "friendly") out = "Hey! " + v.charAt(0).toLowerCase() + v.slice(1) + " 😊";
    else if (action === "translate") out = "[JP] " + v;
    else if (action === "rewrite") out = v.replace(/\bi\b/gi, "I").replace(/\s{2,}/g, " ").trim();
    setValue(out);
    setAiOpen(false);
  };

  return (
    <div className="px-4 pb-4 pt-2">
      <div className="relative rounded-xl border border-white/10 bg-surface/80 p-2 backdrop-blur-glass lit-edge focus-within:border-white/20">
        {/* AI provenance hint when assisting */}
        <AnimatePresence>
          {aiOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-2 flex flex-wrap gap-1 border-b border-white/8 pb-2"
            >
              {AI_ACTIONS.map((a) => (
                <motion.button
                  key={a.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => runAi(a.id)}
                  className="flex items-center gap-1.5 rounded-md bg-ai/10 px-2 py-1 text-label-md text-ai hover:bg-ai/20"
                >
                  <a.icon size={12} /> {a.label}
                </motion.button>
              ))}
              <span className="ml-auto self-center text-label-md text-ink-tertiary">
                AI assist · provenance flagged on send
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            value={value}
            onChange={onChange}
            onKeyDown={onKey}
            rows={1}
            placeholder="Message the room…"
            className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-body-md text-ink-primary placeholder:text-ink-tertiary focus:outline-none"
          />
          <div className="flex items-center gap-1 pb-1">
            <button
              type="button"
              aria-label="AI assist"
              title="AI assist"
              onClick={() => setAiOpen((v) => !v)}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-full transition-colors",
                aiOpen ? "bg-ai/20 text-ai" : "text-ink-tertiary hover:bg-white/8 hover:text-ai",
              )}
            >
              <Sparkles size={16} />
            </button>
            <button
              type="button"
              aria-label="Emoji"
              className="grid h-8 w-8 place-items-center rounded-full text-ink-tertiary hover:bg-white/8"
            >
              <Smile size={16} />
            </button>
            <motion.button
              type="button"
              aria-label="Send"
              onClick={send}
              disabled={!value.trim()}
              whileTap={{ scale: 0.92 }}
              className={cn(
                "grid h-8 w-8 place-items-center rounded-full transition-colors",
                value.trim()
                  ? "bg-[var(--space-accent)] text-deep hover:brightness-110"
                  : "bg-white/5 text-ink-tertiary",
              )}
              style={value.trim() ? { boxShadow: "0 0 18px var(--space-accent-soft)" } : undefined}
            >
              <Send size={15} />
            </motion.button>
          </div>
        </div>
      </div>
      <div className="mt-1.5 flex items-center justify-between px-1 text-mono-sm text-ink-tertiary">
        <span className="hidden sm:inline">
          <Kbd>⌘↩</Kbd> send · <Kbd>⌘⇧↩</Kbd> AI rewrite
        </span>
        {selfCamera && <span className="text-voice">camera on</span>}
      </div>
    </div>
  );
}
