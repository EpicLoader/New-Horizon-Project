# 13 — Folder Structure

Monorepo. pnpm workspaces. One desktop app, one Go backend service tree, shared docs/config.

```
New-Horizon-Project/
├─ docs/                       # this design record (00–18)
├─ apps/
│  └─ desktop/                 # Tauri + Vite + React + TS (the client)
│     ├─ src/
│     │  ├─ app/               # shell: providers, Tauri integration, global layout
│     │  ├─ processes/         # onboarding, first-run, voice-setup
│     │  ├─ widgets/
│     │  │  ├─ canvas/         # the spatial canvas (Constellation/Space/Room levels)
│     │  │  ├─ room-interior/  # Level 2 composition (river + ring + stage + composer)
│     │  │  ├─ command-palette/
│     │  │  ├─ people-layer/
│     │  │  └─ dock/
│     │  ├─ features/
│     │  │  ├─ presence/       # living-card presence state + hooks
│     │  │  ├─ messaging/      # message river, composer, reactions, threads
│     │  │  ├─ voice/          # WebRTC, voice ring, mic pill
│     │  │  ├─ media/          # screen share / video / media stage
│     │  │  ├─ ai/             # summaries, inline affordances, AI threads
│     │  │  ├─ rooms/          # room CRUD, living room object
│     │  │  ├─ spaces/         # space cluster, accent theming
│     │  │  ├─ people/         # people layer, DMs
│     │  │  ├─ realtime/       # WS client + event bus
│     │  │  ├─ notifications/
│     │  │  ├─ search/         # smart search (palette NL)
│     │  │  └─ native/         # Tauri API abstraction
│     │  ├─ entities/          # Space, Room, Message, Person, VoiceSession, File (model + small UI)
│     │  ├─ shared/
│     │  │  ├─ ui/             # design system primitives (GlassPanel, PresenceDot, etc.)
│     │  │  ├─ lib/            # utils, formatters, ids
│     │  │  ├─ api/            # typed REST/WS client
│     │  │  ├─ config/         # env, endpoints
│     │  │  └─ types/          # cross-cutting types
│     │  ├─ styles/            # tailwind layers, globals, fonts
│     │  └─ main.tsx
│     ├─ src-tauri/            # Rust: tauri.conf, commands, window/decoration, autoupdate
│     ├─ public/
│     ├─ index.html
│     ├─ vite.config.ts
│     ├─ tailwind.config.ts
│     ├─ tsconfig.json
│     └─ package.json
│
├─ services/
│  └─ nexus-api/               # Go backend (all services in one repo, separate cmd binaries)
│     ├─ cmd/
│     │  ├─ gateway/           # nexus-gateway
│     │  ├─ rt/                # nexus-rt (websocket hub)
│     │  ├─ auth/              # nexus-auth
│     │  ├─ media/             # nexus-media
│     │  ├─ ai/                # nexus-ai
│     │  └─ signaling/         # nexus-signaling
│     ├─ internal/
│     │  ├─ domain/            # entities, value objects
│     │  ├─ store/             # postgres, redis, s3 repositories
│     │  ├─ service/           # business logic per capability
│     │  ├─ transport/         # http handlers, ws frames, grpc servers
│     │  ├─ realtime/          # hub, sharding, pubsub
│     │  ├─ webrtc/            # signaling, sfu control, turn creds
│     │  ├─ ai/                # llm broker, embeddings, vector search
│     │  └─ config/
│     ├─ migrations/           # sql migrations
│     ├─ proto/                # gRPC service definitions
│     ├─ go.mod
│     └─ Makefile
│
├─ packages/
│  ├─ ui/                      # (optional) shared React design system package
│  ├─ tokens/                  # design tokens (JSON → tailwind/css) shared web/native
│  └─ config/                  # shared tsconfig, eslint, tailwind preset
│
├─ .github/workflows/          # CI: typecheck, lint, test, build, tauri release
├─ pnpm-workspace.yaml
├─ package.json
└─ README.md
```

## Rules
- **No file > ~300 lines of component logic.** Split into subcomponents/hooks.
- **No duplicated components.** A UI element exists in one place (shared/ui or its entity) and is
  reused.
- **Public APIs via `index.ts`.** Importers use `@/features/voice`, never deep paths.
- **Feature-Sliced layer order enforced by ESLint import boundaries.**
