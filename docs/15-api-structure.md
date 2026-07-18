# 15 — API Structure

REST (JSON) for CRUD, WebSocket for realtime, gRPC inter-service. Versioned `/v1`.

## REST — `/v1` (nexus-gateway)

### Auth
| Method | Path | Purpose |
|--------|------|---------|
| POST | `/auth/register` | create account |
| POST | `/auth/login` | email+password / OIDC callback |
| POST | `/auth/refresh` | rotate refresh → new access JWT |
| POST | `/auth/logout` | revoke session |
| GET  | `/auth/me` | current user + devices |

### Spaces
| GET | `/spaces` | list my spaces |
| POST | `/spaces` | create space |
| GET | `/spaces/{id}` | space detail |
| PATCH | `/spaces/{id}` | update (name/accent/icon) |
| DELETE | `/spaces/{id}` | delete (owner) |
| GET | `/spaces/{id}/members` | members |
| POST | `/spaces/{id}/members` | invite |
| PATCH | `/spaces/{id}/members/{uid}` | role |
| DELETE | `/spaces/{id}/members/{uid}` | kick/leave |

### Rooms
| GET | `/spaces/{id}/rooms` | rooms (with live state: occupants, voice, unread, ai summary) |
| POST | `/spaces/{id}/rooms` | create room |
| GET | `/rooms/{id}` | room detail |
| PATCH | `/rooms/{id}` | update / reorder |
| DELETE | `/rooms/{id}` | delete |
| GET | `/rooms/{id}/events?since_seq=` | catch-up event log |
| PATCH | `/rooms/{id}/me` | read cursor / mute / snooze / pin |

### Messages
| GET | `/rooms/{id}/messages?before=&limit=` | paginated history |
| POST | `/rooms/{id}/messages` | send (idempotency-key) |
| PATCH | `/messages/{id}` | edit |
| DELETE | `/messages/{id}` | soft delete |
| POST | `/messages/{id}/reactions` | react |
| DELETE | `/messages/{id}/reactions/{emoji}` | unreact |

### People / presence
| GET | `/spaces/{id}/people` | members with presence |
| GET | `/people` | cross-space people (DM-able) |
| GET | `/people/{id}` | profile |

### Files
| POST | `/spaces/{id}/files:presign` | get S3 upload URL |
| POST | `/spaces/{id}/files` | register uploaded file |
| GET | `/spaces/{id}/files?q=` | search files |
| GET | `/files/{id}` | metadata / download URL |

### Voice
| POST | `/rooms/{id}/voice` | join voice → returns signaling token + turn creds |
| DELETE | `/rooms/{id}/voice` | leave |
| GET | `/rooms/{id}/voice` | current session + participants |

### AI
| POST | `/rooms/{id}/ai/summarize` | summarize (since_seq..until_seq) |
| POST | `/messages/{id}/ai` | `{action: translate\|rewrite\|recall}` |
| POST | `/ai/search` | NL semantic search across spaces |
| POST | `/ai/suggest-reply` | suggest replies for a message |
| POST | `/voice/{id}/ai/notes` | generate meeting notes |

### Notifications
| GET | `/notifications` | unified stream |
| PATCH | `/notifications/{id}` | mark read |
| POST | `/notifications:markAll` | mark all |

## WebSocket — `/v1/rt` (nexus-rt)

Single connection per device. Auth via `Sec-WebSocket-Protocol` or `?token=`. Frames are JSON:
`{ t: "type", d: {...}, seq?: number }`.

### Client → Server
| `t` | Purpose |
|-----|---------|
| `subscribe` | `{ spaces:[ids] }` / `{ rooms:[ids] }` |
| `unsubscribe` | leave a scope |
| `presence` | `{ status, customStatus }` update my presence |
| `typing` | `{ roomId, isTyping }` |
| `voice.state` | `{ roomId, muted, deafened, video, sharing }` |
| `event.ack` | `{ roomId, seq }` cursor (enables reliable delivery) |
| `ping` | keepalive |

### Server → Client
| `t` | Purpose |
|-----|---------|
| `message.new` | new message in a subscribed room |
| `message.update` / `message.delete` | |
| `reaction` | add/remove |
| `presence.update` | member presence changed |
| `typing` | someone typing |
| `voice.update` | voice session state changed (join/leave/mute/speak) |
| `room.update` | room metadata/state changed |
| `ai.summary` | proactive summary ready |
| `notification` | unified notif |
| `sync` | catch-up batch (events since last ack) |
| `error` | `{ code, message }` |

### Reliability
- Per-room `seq`; client acks; server replays missed on reconnect (`?since_seq=` via REST or
  `sync` frame). At-least-once; idempotency by event id.
- Sharding: connection routed to an rt shard owning the Space; cross-shard via Redis pub/sub.

## gRPC (internal, mTLS) — `proto/`
- `RealtimeBus` — pub/sub between gateway ↔ rt.
- `AuthService` — token verify, session create.
- `MediaService` — presign, complete, thumbnail.
- `AIService` — summarize, translate, rewrite, embed, vector search.
- `SignalingService` — negotiate WebRTC, mint turn creds.

## Error model
```json
{ "error": { "code": "room_not_found", "message": "...", "details": {} } }
```
HTTP status maps to `code` family (4xx client, 5xx server, 409 conflict, 429 rate-limited with
`Retry-After`). All mutating endpoints accept `Idempotency-Key`.
