# 16 — WebRTC Architecture

Real-time voice/video/screen-share. Go signaling + coturn TURN + a Selective Forwarding Unit
(SFU) for multi-party. No full-mesh beyond 2–3 participants.

## Topology

```
Client A ─┐                              ┌─ Client B
Client B ─┼──▶ nexus-signaling (Go) ◀──┤
Client C ─┘         │                   └─ Client C
                    │ mint
                    ▼
               coturn (TURN/STUN)
                    │
                    ▼
                 SFU  ◀── publishes & forwards simulcast streams
```

- **Signaling** (`nexus-signaling`, Go): exchanges SDP offer/answer + ICE candidates over the
  realtime WebSocket (`voice.signal` frames). Stateless-ish; horizontal scale.
- **TURN/STUN** (`coturn`): NAT traversal. Per-session credentials minted via REST
  `/rooms/{id}/voice` (short-lived, time-limited HMAC).
- **SFU**: forwards published tracks to subscribers (simulcast for video: low/med/high layers;
  audio: Opus DTX). For MVP, a lightweight SFU (e.g. livekit/ion/Pion-based) behind
  `nexus-signaling`; scale-out later.

## Session lifecycle
1. Client: `POST /rooms/{id}/voice` → `{ signalingToken, turnCreds, iceServers, sfuEndpoint }`.
2. Client opens/uses WS; sends `voice.signal` SDP offers to the SFU via signaling relay.
3. ICE candidates exchanged through the same channel until connected.
4. Audio published with Opus DTX + inband fec; video with simulcast (if camera on).
5. Screen share published as a separate video track (max-resolution single layer).
6. `voice.state` updates (mute/deafen/video/sharing) flow over WS to all subscribers → UI reacts.
7. Leave: `DELETE /rooms/{id}/voice` + close peer connections; server finalizes `voice_sessions`.

## Quality & adaptation
- **Audio:** Opus, 48kHz, DTX, noise suppression + AGC + echo cancel (browser native).
- **Video:** VP9/AV1 (pref AV1 where supported) simulcast 3 layers; bandwidth est via
  `getStats()`. Degraded network → drop video layers, keep audio.
- **Screen:** high-res single layer; switches to VP9 if bandwidth allows for text clarity.
- **Audio level** for "who's speaking" + ring light: `getStats()` `outbound-rtp.audioLevel`
  (or `SctpTransport`/analyser fallback) smoothed client-side at 30fps.

## Security
- DTLS-SRTP mandatory; all media encrypted in transit.
- TURN creds scoped per user + per session + time-boxed (≤ 1h).
- Signaling authenticated via the realtime WS (JWT).
- E2E video: future phase (insertable streams) once group E2EE matures; MVP is DTLS-SRTP.

## Resilience
- ICE restart on disconnect; renegotation on device changes (new mic/camera).
-sfu failover: client re-fetches signaling endpoint on failure.
- Voice-session state is the source of truth in Redis (ephemeral) → PostgreSQL on end (audit).
