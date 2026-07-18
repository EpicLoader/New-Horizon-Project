# Nexus API — Go backend

All six Nexus services live in this single repo as separate cmd binaries
(docs/11-backend-architecture.md). Each is independently deployable.

## Services

| Service          | cmd           | Purpose |
|------------------|---------------|---------|
| nexus-gateway    | `cmd/gateway` | Public REST API: auth, CRUD, AI orchestration, file presign |
| nexus-rt         | `cmd/rt`      | WebSocket hub: presence, messages, typing, room state |
| nexus-auth       | `cmd/auth`    | JWT issuance, refresh rotation, sessions, OIDC |
| nexus-media      | `cmd/media`   | S3 presign, upload completion, thumbnails |
| nexus-ai         | `cmd/ai`      | LLM broker, embeddings, pgvector semantic search |
| nexus-signaling  | `cmd/signaling` | WebRTC negotiation, coturn credential minting |

## Layout
```
cmd/            service entrypoints (one main.go per binary)
internal/
  domain/       entity types (mirrors docs/02 + docs/14)
  config/       env-driven config
  server/       shared HTTP bootstrap + graceful shutdown
  transport/    REST handlers (docs/15-api-structure.md)
  realtime/     WebSocket hub (nexus-rt)
  store/        postgres/redis/s3 repositories (Phase 1+)
  service/      business logic per capability (Phase 1+)
  webrtc/       signaling + SFU control (Phase 2)
  ai/           LLM broker + vector search (Phase 4)
migrations/     SQL migrations
proto/          gRPC service definitions
```

## Quick start

```bash
# requires Go 1.24+
export DATABASE_URL="postgres://nexus:nexus@localhost:5432/nexus?sslmode=disable"
export JWT_SECRET="dev-secret-change-me"
make build         # builds all services to bin/
make run-gateway   # :8080
make run-rt        # :8081 (set HTTP_ADDR=:8081)
make migrate-up    # apply schema (requires psql)
```

## Status
Phase 0 — service skeletons compile, REST routes registered as stubs, WS hub
accepts connections, schema + proto defined. Phase 1+ wires real stores/logic
per docs/18-roadmap.md.

## See also
- docs/14-database-schema.md — schema
- docs/15-api-structure.md — REST + WebSocket + gRPC
- docs/16-webrtc-architecture.md — voice/video
- docs/17-auth-security.md — auth & security model
