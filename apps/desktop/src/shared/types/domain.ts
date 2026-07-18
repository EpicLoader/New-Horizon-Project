/**
 * Cross-cutting domain types. Mirrors the object model in
 * docs/02-information-architecture.md. Kept framework-agnostic.
 */

export type AccentName =
  | "aurora"
  | "ember"
  | "verdant"
  | "violet"
  | "rose"
  | "solar";

export type PresenceStatus =
  | "online"
  | "idle"
  | "dnd"
  | "away"
  | "offline";

/** Rich activity broadcast by a living card (P1: people are primary). */
export type Activity =
  | "typing"
  | "speaking"
  | "streaming"
  | "screen-sharing"
  | "ai-available"
  | "busy"
  | "away"
  | "gaming"
  | "coding"
  | "listening"
  | "in-call"
  | "idle";

export interface Person {
  id: string;
  username: string;
  displayName: string;
  avatarHue: number; // 0..360 — drives a deterministic gradient avatar
  status: PresenceStatus;
  customStatus?: string;
  activity?: Activity;
  /** Room currently focused / occupied, if any. */
  roomId?: string;
  spaceIds: string[];
}

export interface Space {
  id: string;
  name: string;
  slug: string;
  accent: AccentName;
  /** deterministic emoji-free glyph; rendered as a monogram */
  monogram: string;
  description?: string;
  memberIds: string[];
  roomIds: string[];
}

export type RoomKind = "lounge" | "voice" | "stream" | "project" | "thread";

export interface Room {
  id: string;
  spaceId: string;
  parentId?: string; // threads
  name: string;
  kind: RoomKind;
  topic?: string;
  /** canvas position hint (auto-arranged when absent) */
  pinned?: { x: number; y: number };
  /** unread message count */
  unread: number;
  mentioned: boolean;
  /** ids of people currently occupying the room */
  occupantIds: string[];
  /** ids of people in the voice session */
  voiceParticipantIds: string[];
  /** id of the person sharing screen, if any */
  sharingId?: string;
  /** one-line AI summary chip */
  aiSummary?: string;
  /** whether someone is currently typing */
  typingIds: string[];
  /** true when a stream is live */
  live: boolean;
}

export interface Message {
  id: string;
  roomId: string;
  authorId: string;
  content: string;
  createdAt: number; // epoch ms
  editedAt?: number;
  aiAssisted?: boolean;
  replyToId?: string;
  reactions: { emoji: string; userIds: string[] }[];
}

export interface VoiceSessionState {
  roomId: string;
  participantIds: string[];
  speakingIds: string[];
  mutedIds: string[];
  deafenedIds: string[];
  videoIds: string[];
  sharingId?: string;
}

export type ZoomLevel = 0 | 1 | 2;

/** Camera through the spatial canvas (docs/03-navigation-system.md). */
export interface Camera {
  level: ZoomLevel;
  spaceId: string | null;
  roomId: string | null;
}
