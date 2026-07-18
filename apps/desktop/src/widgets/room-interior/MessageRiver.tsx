import { useEffect, useMemo, useRef } from "react";
import { useWorld } from "@/features/realtime/worldStore";
import { dayLabel } from "@/shared/lib/utils";
import { MessageItem } from "./MessageItem";

const GROUP_GAP_MS = 5 * 60_000; // 5 min → same author keeps header hidden

export function MessageRiver({ roomId }: { roomId: string }) {
  const allMessages = useWorld((s) => s.messages);
  const messages = useMemo(
    () =>
      allMessages
        .filter((m) => m.roomId === roomId)
        .sort((a, b) => a.createdAt - b.createdAt),
    [allMessages, roomId],
  );
  const scrollerRef = useRef<HTMLDivElement>(null);

  // auto-stick to bottom when new messages arrive
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages.length, roomId]);

  let lastAuthor: string | undefined;
  let lastTs = 0;
  let lastDay = "";

  return (
    <div
      ref={scrollerRef}
      className="no-scrollbar flex-1 overflow-y-auto py-4"
      role="log"
      aria-live="polite"
    >
      {messages.map((m) => {
        const day = dayLabel(m.createdAt);
        const showDay = day !== lastDay;
        if (showDay) lastDay = day;
        const showHeader =
          showDay || m.authorId !== lastAuthor || m.createdAt - lastTs > GROUP_GAP_MS;
        lastAuthor = m.authorId;
        lastTs = m.createdAt;
        return (
          <div key={m.id}>
            {showDay && <DayDivider label={day} />}
            <MessageItem message={m} showHeader={showHeader} />
          </div>
        );
      })}
      <div className="h-4" />
    </div>
  );
}

function DayDivider({ label }: { label: string }) {
  return (
    <div className="my-4 flex items-center gap-3 px-4">
      <div className="h-px flex-1 bg-white/6" />
      <span className="rounded-full bg-white/5 px-2.5 py-1 text-label-md text-ink-tertiary">
        {label}
      </span>
      <div className="h-px flex-1 bg-white/6" />
    </div>
  );
}
