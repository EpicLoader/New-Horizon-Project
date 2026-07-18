import { create } from "zustand";
import { nanoid } from "nanoid";
import type {
  Message,
  Person,
  Room,
  Space,
  VoiceSessionState,
} from "@/shared/types/domain";
import {
  seedMessages,
  seedPeople,
  seedRooms,
  seedSpaces,
  seedVoice,
} from "@/shared/api/seed";
import { shortId } from "@/shared/lib/utils";

interface WorldState {
  people: Person[];
  spaces: Space[];
  rooms: Room[];
  messages: Message[];
  voice: VoiceSessionState;

  // selectors
  person: (id: string) => Person | undefined;
  space: (id: string) => Space | undefined;
  room: (id: string) => Room | undefined;

  // messaging
  sendMessage: (roomId: string, authorId: string, content: string, opts?: { aiAssisted?: boolean; replyToId?: string }) => void;
  editMessage: (id: string, content: string) => void;
  deleteMessage: (id: string) => void;
  toggleReaction: (messageId: string, userId: string, emoji: string) => void;
  markRead: (roomId: string) => void;

  // presence / activity
  setActivity: (personId: string, activity: Person["activity"]) => void;
  setTyping: (roomId: string, personId: string, typing: boolean) => void;

  // voice
  joinVoice: (roomId: string, personId: string) => void;
  leaveVoice: (personId: string) => void;
  setMuted: (personId: string, muted: boolean) => void;
  setDeafened: (personId: string, deaf: boolean) => void;
  setSpeaking: (personId: string, speaking: boolean) => void;
  setSharing: (roomId: string, personId: string | undefined) => void;

  // rooms
  setRoomAiSummary: (roomId: string, summary: string) => void;
}

export const useWorld = create<WorldState>((set, get) => ({
  people: seedPeople,
  spaces: seedSpaces,
  rooms: seedRooms,
  messages: seedMessages,
  voice: seedVoice,

  person: (id) => get().people.find((p) => p.id === id),
  space: (id) => get().spaces.find((s) => s.id === id),
  room: (id) => get().rooms.find((r) => r.id === id),

  sendMessage: (roomId, authorId, content, opts) =>
    set((s) => {
      if (!content.trim()) return s;
      const msg: Message = {
        id: nanoid(8),
        roomId,
        authorId,
        content: content.trim(),
        createdAt: Date.now(),
        reactions: [],
        aiAssisted: opts?.aiAssisted,
        replyToId: opts?.replyToId,
      };
      // clear typing for the author and bump occupants
      const rooms = s.rooms.map((r) =>
        r.id === roomId
          ? { ...r, typingIds: r.typingIds.filter((t) => t !== authorId), occupantIds: Array.from(new Set([...r.occupantIds, authorId])) }
          : r,
      );
      return { messages: [...s.messages, msg], rooms };
    }),

  editMessage: (id, content) =>
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === id ? { ...m, content, editedAt: Date.now() } : m,
      ),
    })),

  deleteMessage: (id) =>
    set((s) => ({ messages: s.messages.filter((m) => m.id !== id) })),

  toggleReaction: (messageId, userId, emoji) =>
    set((s) => ({
      messages: s.messages.map((m) => {
        if (m.id !== messageId) return m;
        const existing = m.reactions.find((r) => r.emoji === emoji);
        let reactions;
        if (!existing) {
          reactions = [...m.reactions, { emoji, userIds: [userId] }];
        } else if (existing.userIds.includes(userId)) {
          reactions = m.reactions
            .map((r) =>
              r.emoji === emoji ? { ...r, userIds: r.userIds.filter((u) => u !== userId) } : r,
            )
            .filter((r) => r.userIds.length > 0);
        } else {
          reactions = m.reactions.map((r) =>
            r.emoji === emoji ? { ...r, userIds: [...r.userIds, userId] } : r,
          );
        }
        return { ...m, reactions };
      }),
    })),

  markRead: (roomId) =>
    set((s) => ({
      rooms: s.rooms.map((r) =>
        r.id === roomId ? { ...r, unread: 0, mentioned: false } : r,
      ),
    })),

  setActivity: (personId, activity) =>
    set((s) => ({
      people: s.people.map((p) => (p.id === personId ? { ...p, activity } : p)),
    })),

  setTyping: (roomId, personId, typing) =>
    set((s) => ({
      rooms: s.rooms.map((r) => {
        if (r.id !== roomId) return r;
        const next = typing
          ? Array.from(new Set([...r.typingIds, personId]))
          : r.typingIds.filter((t) => t !== personId);
        return { ...r, typingIds: next };
      }),
    })),

  joinVoice: (roomId, personId) =>
    set((s) => {
      const voice: VoiceSessionState = s.voice.roomId === roomId
        ? s.voice
        : { roomId, participantIds: [], speakingIds: [], mutedIds: [], deafenedIds: [], videoIds: [] };
      const participantIds = Array.from(new Set([...voice.participantIds, personId]));
      const rooms = s.rooms.map((r) =>
        r.id === roomId
          ? { ...r, voiceParticipantIds: participantIds, occupantIds: Array.from(new Set([...r.occupantIds, personId])) }
          : r,
      );
      return { voice: { ...voice, participantIds }, rooms };
    }),

  leaveVoice: (personId) =>
    set((s) => {
      const participantIds = s.voice.participantIds.filter((p) => p !== personId);
      const speakingIds = s.voice.speakingIds.filter((p) => p !== personId);
      const rooms = s.rooms.map((r) =>
        r.id === s.voice.roomId ? { ...r, voiceParticipantIds: participantIds } : r,
      );
      return {
        voice: { ...s.voice, participantIds, speakingIds, sharingId: s.voice.sharingId === personId ? undefined : s.voice.sharingId },
        rooms,
      };
    }),

  setMuted: (personId, muted) =>
    set((s) => ({
      voice: muted
        ? { ...s.voice, mutedIds: Array.from(new Set([...s.voice.mutedIds, personId])) }
        : { ...s.voice, mutedIds: s.voice.mutedIds.filter((p) => p !== personId) },
    })),

  setDeafened: (personId, deaf) =>
    set((s) => ({
      voice: deaf
        ? { ...s.voice, deafenedIds: Array.from(new Set([...s.voice.deafenedIds, personId])) }
        : { ...s.voice, deafenedIds: s.voice.deafenedIds.filter((p) => p !== personId) },
    })),

  setSpeaking: (personId, speaking) =>
    set((s) => ({
      voice: speaking
        ? { ...s.voice, speakingIds: Array.from(new Set([...s.voice.speakingIds, personId])) }
        : { ...s.voice, speakingIds: s.voice.speakingIds.filter((p) => p !== personId) },
    })),

  setSharing: (roomId, personId) =>
    set((s) => ({
      voice: s.voice.roomId === roomId ? { ...s.voice, sharingId: personId } : s.voice,
      rooms: s.rooms.map((r) =>
        r.id === roomId ? { ...r, sharingId: personId ?? undefined, live: !!personId } : r,
      ),
    })),

  setRoomAiSummary: (roomId, summary) =>
    set((s) => ({
      rooms: s.rooms.map((r) => (r.id === roomId ? { ...r, aiSummary: summary } : r)),
    })),
}));

/** id for transient realtime events (kept here so the engine can import a stable fn). */
export const newEventId = shortId;
