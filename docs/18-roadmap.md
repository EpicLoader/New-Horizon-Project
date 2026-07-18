# 18 — Development Roadmap

Phased. Each phase ships something runnable. Production quality per feature; no half-features.

## Phase 0 — Foundations ✅ (this PR)
- Full design record (`docs/00–18`): vision, IA, navigation, design system, motion, layouts,
  voice/AI UX, interaction/a11y, backend, frontend, schema, API, WebRTC, auth/security, roadmap.
- Monorepo scaffold: pnpm workspace, `apps/desktop` (Tauri + Vite + React + TS + Tailwind +
  Framer Motion), `services/nexus-api` (Go), shared config.
- Design system tokens + primitives (`shared/ui`).
- **Spatial canvas MVP:** Constellation → Space → Room zoom with springy depth, breathing rooms,
  accent lighting.
- **Living Room object + Living Cards + VoiceRing (simulated state) + Command Palette + Dock +
  MessageRiver + Composer + AI SummaryBanner** — all wired to a mock realtime layer so the product
  *feels alive* without a backend.
- Go backend skeleton: gateway + rt + auth + signaling cmd stubs, proto, migrations, Makefile.

## Phase 1 — Realtime backbone
- Go: auth (JWT + refresh), spaces/rooms/messages CRUD, `nexus-rt` WS hub + Redis pub/sub,
  `room_events` catch-up.
- Client: replace mock realtime with WS client; TanStack Query; optimistic send + reconciliation.
- Presence + typing over WS; living cards reflect real state.

## Phase 2 — Voice
- `nexus-signaling` + coturn integration; client WebRTC peer connection; 1:1 then SFU multi-party.
- VoiceRing driven by real `audioLevel`; mic pill; mute/deafen/share; live captions (AI).

## Phase 3 — Media & files
- S3 presign uploads, thumbnails, message attachments; MediaStage for screen share/video.

## Phase 4 — Ambient AI
- `nexus-ai`: summarize, translate, rewrite, suggest-reply, semantic search (pgvector).
- Proactive `SummaryBanner` on room entry; inline AI affordances; provenance flags; per-Space scope.

## Phase 5 — Polish & a11y
- Full keyboard map, focus management, list-mode a11y fallback, reduced-motion, captions, forced-contrast.
- Storybook + visual regression; Playwright E2E; CI gates (typecheck/lint/test/build).
- Tauri autoupdate, tray, global hotkeys, deep links, native notifications.

## Phase 6 — Reach
- Tablet/mobile (PWA first; React Native later) sharing tokens + object model + API.
- Spatial audio; group E2EE (insertable streams); federation consideration.

## Definition of done (per feature)
- Typed end-to-end; lint + typecheck + tests green.
- Storybook entry for UI components.
- Documented in the relevant `docs/` page.
- Accessible (keyboard + screen-reader + reduced-motion) — or explicitly scoped out with a ticket.
- Never resembles the Discord/Slack/Telegram layout.
