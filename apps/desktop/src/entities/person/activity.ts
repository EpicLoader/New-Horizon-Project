import type { Activity } from "@/shared/types/domain";

/** Human label for a living-card activity (P1: people are primary). */
export const ACTIVITY_LABEL: Record<Activity, string> = {
  typing: "typing",
  speaking: "speaking",
  streaming: "streaming",
  "screen-sharing": "sharing screen",
  "ai-available": "AI available",
  busy: "busy",
  away: "away",
  gaming: "gaming",
  coding: "coding",
  listening: "listening",
  "in-call": "in a call",
  idle: "around",
};

/** Color cue for an activity (used for the small status text + dot). */
export const ACTIVITY_COLOR: Record<Activity, string> = {
  typing: "#6EA8FF",
  speaking: "#3DD68C",
  streaming: "#FF8A5C",
  "screen-sharing": "#FF8A5C",
  "ai-available": "#B794FF",
  busy: "#FF6B6B",
  away: "#6B7185",
  gaming: "#FF7AA8",
  coding: "#4FD1A1",
  listening: "#6EA8FF",
  "in-call": "#3DD68C",
  idle: "#6B7185",
};

export const ACTIVITY_EMOJI: Partial<Record<Activity, string>> = {
  typing: "✍️",
  speaking: "🎙",
  streaming: "📡",
  "screen-sharing": "🖥",
  "ai-available": "✦",
  busy: "•",
  away: "◐",
  gaming: "🎮",
  coding: "⌘",
  listening: "♪",
  "in-call": "🎙",
  idle: "○",
};
