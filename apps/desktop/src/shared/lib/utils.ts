import { clsx, type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/** Linear interpolate. */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Clamp a number to a range. */
export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

/** Smoothstep easing for natural-feeling interpolation. */
export const smoothstep = (t: number) => t * t * (3 - 2 * t);

/** Format an epoch-ms timestamp as a short relative time ("now", "3m", "2h", "Mon"). */
export function relativeTime(ts: number, now = Date.now()): string {
  const diff = Math.max(0, now - ts);
  const s = Math.floor(diff / 1000);
  if (s < 45) return "now";
  if (s < 90) return "1m";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d`;
  return new Date(ts).toLocaleDateString(undefined, { weekday: "short" });
}

/** Format epoch-ms as HH:MM. */
export function clockTime(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Group messages into "today / yesterday / date" dividers. */
export function dayLabel(ts: number, now = Date.now()): string {
  const d = new Date(ts);
  const today = new Date(now);
  const yesterday = new Date(now - 86_400_000);
  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

/** Deterministic-ish short id. */
export function shortId(): string {
  return Math.random().toString(36).slice(2, 10);
}
