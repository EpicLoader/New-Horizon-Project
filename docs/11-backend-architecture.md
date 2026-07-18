# 11 — Backend Architecture

Go-based, service-oriented, real-time-first. Designed for horizontal scale and low-latency
presence/voice signaling.

## Services

```
┌─────────────────────────────────────────────────────────────┐
│                        Tauri Desktop                         │
│  React + TS + Framer Motion (spatial canvas, WebRTC client)  │
└───────────┬──────────────────────────────┬──────────────────┘
            │ HTTPS (REST + SSE)            │ WebSocket (rt)
            ▼                               ▼
┌──────────────────────┐         ┌──────────────────────────┐
│  nexus-gateway       │         │  nexus-rt (realtime hub) │
│  (REST/JSON API,     │         │  (WebSocket fan-out:     │
│   auth, file uploads,│         │   presence, messages,    │
│   search, AI broker) │         │   typing, room state)    │
└──────┬───────────────┘         └──────────┬───────────────┘
       │ gRPC                              │ gRPC
       ▼                                   ▼
┌────────────┐  ┌──────────────┐  ┌────────────────┐  ┌─────────────┐
│ nexus-auth │  │ nexus-media  │  │ nexus-ai       │  │ nexus-signaling │
│ (OIDC/JWT, │  │ (S3 presign, │  │ (LLM broker,   │  │ (WebRTC SFU     │
│  sessions) │  │  thumbnails) │  │  embeddings,   │  │  negotiation,   │
└────────────┘  └──────────────┘  │  vector store) │  │  coturn creds)  │
                                  └────────────────┘  └─────────────────┘
       │                │                  │                   │
       ▼                ▼                  ▼                   ▼
┌──────────┐     ┌──────────┐       ┌────────────┐      ┌──────────────┐
│PostgreSQL│     │   S3     │       │  pgvector  │      │ Redis + coturn│
│ (source) │     │ (objects)│       │ (AI index) │      │ (pubsub+turn) │
└──────────┘     └──────────┘       └────────────┘      └──────────────┘
```

### Service responsibilities
- **nexus-gateway** — public REST API: auth handoff, CRUD (spaces/rooms/messages/files), search,
  AI action orchestration, file upload presign. Stateless, scales horizontally behind a LB.
- **nexus-rt** — WebSocket hub: presence, message fan-out, typing, room state, voice-state
  events. Sharded by Space (consistent hashing on `space_id`). Redis pub/sub for cross-shard.
- **nexus-auth** — token issuance (access/refresh), session management, OIDC provider option,
  device management. Short-lived JWTs + rotating refresh tokens.
- **nexus-media** — S3 presigned URLs, upload completion, thumbnail/transcode job enqueuing,
  attachment metadata.
- **nexus-ai** — LLM broker (summarize/translate/rewrite/recall), embeddings + pgvector for
  semantic search, transcription pipeline hook. Rate-limited, per-Space scoped.
- **nexus-signaling** — WebRTC negotiation (offer/answer/ICE), coturn credential minting,
  selective forwarding coordination with the SFU (for multi-party).

## Communication
- **Client ↔ gateway:** HTTPS REST + SSE (for light push when WS unavailable).
- **Client ↔ nexus-rt:** WebSocket (primary realtime channel, JSON frames; binary for voice
  stats optional).
- **Service ↔ service:** gRPC (typed, fast, internal-only, mTLS).
- **Async:** Redis Streams for jobs (transcode, AI summarize, email); workers consume.

## Data stores
- **PostgreSQL** — source of truth for spaces, rooms, members, messages, files, permissions,
  audit. `pgvector` extension co-located for AI embeddings.
- **Redis** — presence, typing, voice-state, pub/sub fan-out, rate limits, session cache, turn
  credential store, idempotency keys.
- **S3-compatible** — attachments, avatars, media, transcripts, exports.

## Scaling & reliability
- Stateless gateway/rt scale out; rt sharded by Space with consistent hashing + Redis pub/sub.
- DB: primary + read replicas; partition messages by `space_id` for very large Spaces (future).
- Idempotency keys on all mutating REST calls (dedup retries).
- At-least-once delivery on WS; client reconciles via per-room event log + cursors (`last_event_id`).
- Graceful degradation: AI/media can fail without breaking messaging/voice.

## Observability
- Structured logging (slog), OpenTelemetry traces across services, Prometheus metrics.
- Per-room event lag, voice MOS estimate, AI latency p95 as core SLOs.
