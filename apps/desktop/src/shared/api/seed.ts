import type {
  Message,
  Person,
  Room,
  Space,
  VoiceSessionState,
} from "@/shared/types/domain";

/**
 * Seed world for Phase 0. Replaces the backend so the spatial app feels alive
 * without a server (docs/18-roadmap.md). The mock realtime engine mutates this.
 */

export const seedPeople: Person[] = [
  { id: "u_self", username: "you", displayName: "You", avatarHue: 210, status: "online", activity: "idle", spaceIds: ["s_aurora", "s_violet", "s_ember"] },
  { id: "u_maya", username: "maya", displayName: "Maya Chen", avatarHue: 280, status: "online", activity: "coding", roomId: "r_design", spaceIds: ["s_aurora", "s_violet"] },
  { id: "u_kenji", username: "kenji", displayName: "Kenji Park", avatarHue: 150, status: "online", activity: "speaking", roomId: "r_voice", spaceIds: ["s_aurora"] },
  { id: "u_aria", username: "aria", displayName: "Aria Singh", avatarHue: 330, status: "online", activity: "typing", roomId: "r_design", spaceIds: ["s_aurora", "s_rose"] },
  { id: "u_leo", username: "leo", displayName: "Leo Martins", avatarHue: 40, status: "idle", activity: "away", spaceIds: ["s_aurora", "s_ember"] },
  { id: "u_nora", username: "nora", displayName: "Nora Okafor", avatarHue: 190, status: "dnd", activity: "busy", roomId: "r_project", spaceIds: ["s_violet"] },
  { id: "u_jin", username: "jin", displayName: "Jin Tanaka", avatarHue: 100, status: "online", activity: "screen-sharing", roomId: "r_stream", spaceIds: ["s_ember"] },
  { id: "u_sasha", username: "sasha", displayName: "Sasha Volkov", avatarHue: 220, status: "online", activity: "gaming", roomId: "r_voice", spaceIds: ["s_rose"] },
  { id: "u_priya", username: "priya", displayName: "Priya Rao", avatarHue: 300, status: "online", activity: "listening", roomId: "r_voice", spaceIds: ["s_aurora", "s_violet"] },
  { id: "u_finn", username: "finn", displayName: "Finn Murphy", avatarHue: 170, status: "offline", spaceIds: ["s_aurora"] },
];

export const seedSpaces: Space[] = [
  { id: "s_aurora", name: "Aurora Labs", slug: "aurora", accent: "aurora", monogram: "AL", description: "Product & engineering", memberIds: seedPeople.map(p => p.id), roomIds: ["r_design", "r_voice", "r_general", "r_project", "r_random"] },
  { id: "s_violet", name: "Violet Studio", slug: "violet", accent: "violet", monogram: "VS", description: "Design collective", memberIds: ["u_self", "u_maya", "u_nora", "u_priya"], roomIds: ["r_crit", "r_wip"] },
  { id: "s_ember", name: "Ember Play", slug: "ember", accent: "ember", monogram: "EP", description: "Games & play", memberIds: ["u_self", "u_leo", "u_jin"], roomIds: ["r_stream", "r_lounge_e"] },
  { id: "s_rose", name: "Rosewater", slug: "rose", accent: "rose", monogram: "RW", description: "Friends", memberIds: ["u_self", "u_aria", "u_sasha"], roomIds: ["r_lounge_r"] },
];

const now = Date.now();
const m = (id: string, roomId: string, authorId: string, content: string, minsAgo: number, extra?: Partial<Message>): Message => ({
  id,
  roomId,
  authorId,
  content,
  createdAt: now - minsAgo * 60_000,
  reactions: [],
  ...extra,
});

export const seedRooms: Room[] = [
  { id: "r_design", spaceId: "s_aurora", name: "Design Lounge", kind: "lounge", topic: "Where the spatial canvas is born", unread: 4, mentioned: true, occupantIds: ["u_maya", "u_aria"], voiceParticipantIds: [], typingIds: ["u_aria"], aiSummary: "Maya proposed the new zoom transition; Aria is drafting the motion spec.", live: false },
  { id: "r_voice", spaceId: "s_aurora", name: "Voice Garden", kind: "voice", topic: "Drop in, hang out", unread: 0, mentioned: false, occupantIds: ["u_kenji", "u_sasha", "u_priya"], voiceParticipantIds: ["u_kenji", "u_sasha", "u_priya"], typingIds: [], aiSummary: "Kenji, Sasha & Priya hanging out — talking about the weekend.", live: false },
  { id: "r_general", spaceId: "s_aurora", name: "General", kind: "lounge", topic: "Announcements & chat", unread: 12, mentioned: false, occupantIds: [], voiceParticipantIds: [], typingIds: [], aiSummary: "Release v0.3 shipped; 12 messages about the new palette.", live: false },
  { id: "r_project", spaceId: "s_aurora", name: "Nexus Core", kind: "project", topic: "Engineering planning", unread: 2, mentioned: false, occupantIds: ["u_nora"], voiceParticipantIds: [], typingIds: [], aiSummary: "2 open decisions on the realtime sharding approach.", live: false },
  { id: "r_random", spaceId: "s_aurora", name: "Off-Topic", kind: "lounge", unread: 0, mentioned: false, occupantIds: [], voiceParticipantIds: [], typingIds: [], live: false },
  { id: "r_crit", spaceId: "s_violet", name: "Crit Room", kind: "stream", topic: "Friday design crits", unread: 0, mentioned: false, occupantIds: [], voiceParticipantIds: [], typingIds: [], live: false },
  { id: "r_wip", spaceId: "s_violet", name: "Work In Progress", kind: "project", unread: 7, mentioned: false, occupantIds: ["u_nora"], voiceParticipantIds: [], typingIds: ["u_nora"], aiSummary: "Nora iterating on the voice ring spec; 7 new frames.", live: false },
  { id: "r_stream", spaceId: "s_ember", name: "Stage", kind: "stream", topic: "Live playthroughs", unread: 0, mentioned: false, occupantIds: ["u_jin"], voiceParticipantIds: ["u_jin"], sharingId: "u_jin", typingIds: [], aiSummary: "Jin is screen-sharing a playthrough.", live: true },
  { id: "r_lounge_e", spaceId: "s_ember", name: "Lounge", kind: "lounge", unread: 3, mentioned: false, occupantIds: ["u_leo"], voiceParticipantIds: [], typingIds: [], aiSummary: "Leo planning Saturday's session.", live: false },
  { id: "r_lounge_r", spaceId: "s_rose", name: "Living Room", kind: "lounge", unread: 1, mentioned: false, occupantIds: ["u_sasha"], voiceParticipantIds: [], typingIds: [], aiSummary: "Sasha: 'dinner friday?'", live: false },
];

export const seedMessages: Message[] = [
  m("m1", "r_design", "u_maya", "Okay — the zoom transition should feel like flying *into* the room, not loading it. Springs over linear.", 38),
  m("m2", "r_design", "u_maya", "I'm thinking a continuous camera transform, siblings blur and recede as the selected room opens.", 37, { reactions: [{ emoji: "✨", userIds: ["u_aria", "u_self"] }] }),
  m("m3", "r_design", "u_aria", "Love that. I'll spec the motion — settle with a tiny overshoot, ~520ms on the smooth spring.", 22),
  m("m4", "r_design", "u_aria", "Should unread rooms enlarge slightly when you're at the Space level? Pull the eye.", 21),
  m("m5", "r_design", "u_maya", "Yes, but cap it at +6%. Anything more reads as a bug.", 20, { reactions: [{ emoji: "👍", userIds: ["u_aria"] }] }),
  m("m6", "r_design", "u_self", "What about the accent light washing the whole Space canvas?", 8),
  m("m7", "r_design", "u_maya", "Radial gradient from the top, tied to --space-accent. Subtle. It's what makes each Space feel like its own environment.", 7, { aiAssisted: true }),
  m("m8", "r_general", "u_leo", "v0.3 is out — new palette tokens + breathing motion. Details in the changelog.", 90, { reactions: [{ emoji: "🚀", userIds: ["u_maya", "u_aria", "u_kenji"] }] }),
  m("m9", "r_general", "u_kenji", "The breathing is so subtle, love it. Almost didn't notice it — which is the point.", 88),
  m("m10", "r_general", "u_aria", "Quick q: should mentions flash mention-gold then settle to steady glow?", 60),
  m("m11", "r_project", "u_nora", "Two open decisions: (1) consistent hashing vs range sharding for rt. (2) Redis streams vs kafka for jobs.", 120),
  m("m12", "r_project", "u_nora", "Leaning consistent hashing + Redis streams for now. We can graduate later.", 119),
  m("m13", "r_wip", "u_nora", "Voice ring spec — speaking emits light scaled to audio level, idle dims to 35%.", 15),
  m("m14", "r_lounge_e", "u_leo", "Saturday session — I'll host around 4pm.", 200),
  m("m15", "r_lounge_r", "u_sasha", "dinner friday?", 240),
];

export const seedVoice: VoiceSessionState = {
  roomId: "r_voice",
  participantIds: ["u_kenji", "u_sasha", "u_priya"],
  speakingIds: ["u_kenji"],
  mutedIds: [],
  deafenedIds: [],
  videoIds: [],
};
