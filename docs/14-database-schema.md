# 14 — Database Schema

PostgreSQL 16+. Source of truth. `pgvector` for AI. UUIDv7 for time-sortable IDs.

## Conventions
- All PKs `uuid` (UUIDv7 generated app-side, time-ordered → index-friendly).
- `created_at`/`updated_at` timestamptz default `now()`. Soft-delete via `deleted_at` where useful.
- Per-Space row security via app-level tenant checks (`space_id` on every owned row).
- `bigint` event sequence per room for realtime cursors.

## Tables

```sql
-- ===== Identity =====
CREATE TABLE users (
  id            uuid PRIMARY KEY,
  username      text UNIQUE NOT NULL,          -- global handle
  display_name  text NOT NULL,
  email         citext UNIQUE,
  avatar_url    text,
  status        text DEFAULT 'offline',        -- online|idle|dnd|away|offline
  custom_status text,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE devices (
  id           uuid PRIMARY KEY,
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name         text,
  platform     text,                           -- macos|windows|linux|ios|android|web
  push_token   text,
  last_seen_at timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);

-- ===== Spaces (communities) =====
CREATE TABLE spaces (
  id          uuid PRIMARY KEY,
  name        text NOT NULL,
  slug        text UNIQUE NOT NULL,
  icon_url    text,
  accent      text NOT NULL DEFAULT 'aurora',  -- accent token name
  is_personal boolean NOT NULL DEFAULT false,  -- hidden personal space for DMs
  created_by  uuid REFERENCES users(id),
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE space_members (
  space_id    uuid NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role        text NOT NULL DEFAULT 'member',   -- owner|admin|moderator|member|guest
  joined_at   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (space_id, user_id)
);
CREATE INDEX ON space_members (user_id);

-- ===== Living Rooms =====
CREATE TABLE rooms (
  id           uuid PRIMARY KEY,
  space_id     uuid NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  parent_id    uuid REFERENCES rooms(id) ON DELETE CASCADE, -- for threads (side-rooms)
  name         text NOT NULL,
  kind         text NOT NULL DEFAULT 'lounge',  -- lounge|voice|stream|project|thread
  topic        text,
  order_index  int  NOT NULL DEFAULT 0,
  last_event_seq bigint NOT NULL DEFAULT 0,     -- realtime cursor
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON rooms (space_id, order_index);
CREATE INDEX ON rooms (parent_id) WHERE parent_id IS NOT NULL;

CREATE TABLE room_members_state (
  room_id    uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  last_read_seq bigint NOT NULL DEFAULT 0,
  muted      boolean NOT NULL DEFAULT false,
  snoozed_until timestamptz,
  pinned     boolean NOT NULL DEFAULT false,
  PRIMARY KEY (room_id, user_id)
);

-- ===== Messages =====
CREATE TABLE messages (
  id           uuid PRIMARY KEY,
  room_id      uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  author_id    uuid REFERENCES users(id) ON DELETE SET NULL,
  thread_id    uuid REFERENCES rooms(id) ON DELETE CASCADE,
  content      text NOT NULL,
  content_fmt  text DEFAULT 'markdown',         -- markdown|plain
  reply_to     uuid REFERENCES messages(id) ON DELETE SET NULL,
  edited_at    timestamptz,
  ai_assisted  boolean NOT NULL DEFAULT false,  -- provenance
  deleted_at   timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON messages (room_id, created_at);
CREATE INDEX ON messages (thread_id) WHERE thread_id IS NOT NULL;

CREATE TABLE message_attachments (
  id          uuid PRIMARY KEY,
  message_id  uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  file_id     uuid NOT NULL REFERENCES files(id) ON DELETE CASCADE
);

CREATE TABLE reactions (
  message_id  uuid NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  emoji       text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (message_id, user_id, emoji)
);

-- ===== Files / media =====
CREATE TABLE files (
  id           uuid PRIMARY KEY,
  space_id     uuid NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  uploader_id  uuid REFERENCES users(id),
  name         text NOT NULL,
  mime         text NOT NULL,
  size_bytes   bigint NOT NULL,
  s3_key       text NOT NULL,
  thumb_url    text,
  width        int, height int,
  duration_ms  int,                             -- for audio/video
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON files (space_id, created_at);

-- ===== Voice sessions =====
CREATE TABLE voice_sessions (
  id           uuid PRIMARY KEY,
  room_id      uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  started_at   timestamptz NOT NULL DEFAULT now(),
  ended_at     timestamptz
);

CREATE TABLE voice_participants (
  session_id   uuid NOT NULL REFERENCES voice_sessions(id) ON DELETE CASCADE,
  user_id      uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  muted        boolean NOT NULL DEFAULT false,
  deafened     boolean NOT NULL DEFAULT false,
  video        boolean NOT NULL DEFAULT false,
  sharing      boolean NOT NULL DEFAULT false,   -- screen share
  joined_at    timestamptz NOT NULL DEFAULT now(),
  left_at      timestamptz,
  PRIMARY KEY (session_id, user_id)
);

-- ===== AI =====
CREATE TABLE ai_summaries (
  id          uuid PRIMARY KEY,
  room_id     uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  since_seq   bigint NOT NULL,
  until_seq   bigint NOT NULL,
  digest      jsonb NOT NULL,                    -- {bullets, decisions, questions, refs[]}
  model       text,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ON ai_summaries (room_id, created_at DESC);

-- semantic search embeddings (pgvector)
CREATE TABLE message_embeddings (
  message_id  uuid PRIMARY KEY REFERENCES messages(id) ON DELETE CASCADE,
  space_id    uuid NOT NULL REFERENCES spaces(id) ON DELETE CASCADE,
  embedding   vector(1536)
);
CREATE INDEX ON message_embeddings USING ivfflat (embedding vector_cosine_ops);

-- ===== Realtime event log (for catch-up / cursors) =====
CREATE TABLE room_events (
  room_id    uuid NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  seq        bigint NOT NULL,                    -- per-room monotonic
  type       text NOT NULL,                      -- message|reaction|voice|presence|...
  payload    jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (room_id, seq)
);

-- ===== Auth / sessions (mirrored in Redis) =====
CREATE TABLE sessions (
  id            uuid PRIMARY KEY,
  user_id       uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refresh_hash  text NOT NULL,
  device_id     uuid REFERENCES devices(id) ON DELETE CASCADE,
  expires_at    timestamptz NOT NULL,
  revoked_at    timestamptz,
  created_at    timestamptz NOT NULL DEFAULT now()
);
```

## Notes
- Presence/typing/voice live primarily in **Redis** (ephemeral); these tables are the durable
  record (voice sessions, read cursors, events).
- `room_events` enables catch-up (`?since_seq=`) and idempotent WS replay; TTL-partitioned.
- DMs = rooms in the user's `is_personal` Space → no separate DM schema.
- Embeddings indexed with `ivfflat`; re-indexed on message create via async worker.
