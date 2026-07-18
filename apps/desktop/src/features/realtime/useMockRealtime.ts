import { useEffect, useRef } from "react";
import { useWorld } from "./worldStore";

/**
 * Mock realtime engine (Phase 0). Simulates the world breathing so the spatial
 * app feels alive without a backend: typing ripples, voice "speaking" rotation,
 * occasional incoming messages, presence flickers, AI summary updates.
 *
 * In Phase 1 this is replaced by the WebSocket client (features/realtime/ws).
 * The public mutation surface (useWorld actions) stays identical.
 */

const SIM_AUTHORS = ["u_maya", "u_aria", "u_kenji", "u_nora", "u_leo", "u_sasha"];
const SIM_LINES = [
  "one sec — checking the motion spec",
  "the breathing feels right at 7s, imo",
  "agreed, springs over linear here",
  "voice ring should dim idle to ~35%",
  "i'll push the update in a sec",
  "what if the accent wash was tied to time of day?",
  "cmd+k is *so* fast now",
  "nora's voice ring frames look great",
  "join me in voice? one click",
  "the room remembered where i left off, nice",
];

export function useMockRealtime() {
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const sendMessage = useWorld.getState().sendMessage;
    const setTyping = useWorld.getState().setTyping;
    const setSpeaking = useWorld.getState().setSpeaking;
    const setActivity = useWorld.getState().setActivity;
    const setRoomAiSummary = useWorld.getState().setRoomAiSummary;
    const rooms = useWorld.getState().rooms;

    // pick a "living" room that has people in it to drip messages into
    const livingRoom = rooms.find((r) => r.occupantIds.length > 0 && r.kind === "lounge") ?? rooms[0]!;

    const timers: ReturnType<typeof setTimeout>[] = [];

    // 1) Rotate the "speaking" indicator among voice participants — the heartbeat.
    const voiceTick = setInterval(() => {
      const v = useWorld.getState().voice;
      if (v.participantIds.length === 0) return;
      // pick 0-2 random speakers
      const pool = v.participantIds.filter((p) => !v.mutedIds.includes(p));
      if (pool.length === 0) return;
      const next = new Set<string>();
      const count = Math.random() < 0.5 ? 1 : Math.min(2, pool.length);
      for (let i = 0; i < count; i++) {
        next.add(pool[Math.floor(Math.random() * pool.length)]!);
      }
      // apply
      pool.forEach((p) => setSpeaking(p, next.has(p)));
    }, 2200);

    // 2) Typing ripples + occasional message in the living room.
    let cycle = 0;
    const msgTick = setInterval(() => {
      cycle++;
      const state = useWorld.getState();
      const room = state.room(livingRoom.id);
      if (!room) return;
      const author = SIM_AUTHORS[Math.floor(Math.random() * SIM_AUTHORS.length)]!;
      const person = state.person(author);
      if (!person) return;

      // every other cycle: someone types then sends a message
      if (cycle % 2 === 0) {
        setTyping(room.id, author, true);
        setActivity(author, "typing");
        const t = setTimeout(() => {
          setTyping(room.id, author, false);
          const line = SIM_LINES[Math.floor(Math.random() * SIM_LINES.length)]!;
          sendMessage(room.id, author, line);
          setActivity(author, Math.random() < 0.4 ? "speaking" : "coding");
        }, 1800 + Math.random() * 1400);
        timers.push(t);
      } else {
        // a quiet cycle: clear typing
        setTyping(room.id, author, false);
      }
    }, 6500);

    // 3) Ambient activity flicker — people shift states gently.
    const activityTick = setInterval(() => {
      const people = useWorld.getState().people;
      const online = people.filter((p) => p.id !== "u_self" && p.status !== "offline");
      const target = online[Math.floor(Math.random() * online.length)]!;
      const activities = ["coding", "listening", "idle", "busy", "typing"] as const;
      setActivity(target.id, activities[Math.floor(Math.random() * activities.length)]!);
    }, 9000);

    // 4) AI summary occasionally refreshes on a room — ambient AI presence.
    const aiTick = setInterval(() => {
      const rs = useWorld.getState().rooms;
      const candidates = rs.filter((r) => r.kind !== "voice" && r.occupantIds.length > 0);
      if (candidates.length === 0) return;
      const target = candidates[Math.floor(Math.random() * candidates.length)]!;
      const summaries = [
        "Conversation is lively — a decision on motion timing is forming.",
        "New frames shared; people are reviewing in real time.",
        "Quiet right now — last decision: springs over linear.",
        "Someone asked about accent wash timing — unanswered.",
      ];
      setRoomAiSummary(target.id, summaries[Math.floor(Math.random() * summaries.length)]!);
    }, 14000);

    return () => {
      clearInterval(voiceTick);
      clearInterval(msgTick);
      clearInterval(activityTick);
      clearInterval(aiTick);
      timers.forEach(clearTimeout);
      started.current = false;
    };
  }, []);
}
