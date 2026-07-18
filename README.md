# Nexus

> A desktop-first communication platform for 2030 — spatial, alive, ambient.
> Messaging · voice · video · screen share · AI · files · communities — as **one living space**.

Nexus replaces the server→channel tree with a **zoomable spatial canvas**: communities are
*Spaces* (luminous clusters), conversations are *Living Rooms* (floating glass objects you can
see into). You fly through depth instead of scrolling a sidebar. Voice opens no window — people
simply *become alive*. AI is ambient, not a chatbot.

This is **not** a Discord/Slack/Telegram clone. It is a new navigation paradigm. See
[`docs/README.md`](./docs/README.md) for the full design record (26 deliverables).

## Status
Phase 0 — foundations + spatial canvas MVP with a mock realtime layer (feels alive without a
backend). See [`docs/18-roadmap.md`](./docs/18-roadmap.md).

## Stack
- **Client:** React · TypeScript · Tailwind · Framer Motion · Tauri (Vite)
- **Backend:** Go · WebSocket · WebRTC · gRPC · Redis · PostgreSQL · S3 · coturn
- **Monorepo:** pnpm workspaces · Feature-Sliced Design

## Structure
```
apps/desktop      Tauri + Vite + React client (the spatial app)
services/nexus-api  Go backend (gateway, rt, auth, media, ai, signaling)
packages/*        shared tokens / config
docs/*            complete design & architecture record
```

## Quick start (client)
```bash
pnpm install
pnpm --filter desktop dev      # web build at http://localhost:1420
```
Tauri native shell (`pnpm --filter desktop tauri:dev`) requires Rust + system webview deps.

## Backend
See `services/nexus-api/Makefile`. Go toolchain required (`go1.24+`).

## Principles (summary)
People are the primary object · spatial over hierarchical · the interface breathes · chrome
disappears · one action not five · light guides attention · ambient AI · keyboard first-class ·
depth is real · calm by default, intense on intent.

## Design constraints (non-negotiable)
No left server sidebar · no channel list · no Discord/Slack/Telegram layout — not even as a
"mode." Voice never opens a window. AI is never a chatbot panel.
