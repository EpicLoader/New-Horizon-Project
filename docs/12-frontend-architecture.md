# 12 — Frontend Architecture

React + TypeScript + Tailwind + Framer Motion, packaged as a Tauri desktop app (web build also
runs standalone). **Feature-Sliced Design (FSD)** for modularity.

## Layering (Feature-Sliced Design)

Layers are ordered by dependency direction — upper layers may import lower, never the reverse.

```
app/        → application shell: providers, routing, global layout, Tauri integration
processes/  → cross-feature flows (onboarding, first-run, voice-setup)
widgets/    → composed UI blocks (Canvas, RoomInterior, CommandPalette, PeopleLayer, Dock)
features/   → vertical slices by domain (presence, messaging, voice, media, ai, rooms, spaces,
              people, notifications, search)
entities/   → domain models & their UI (Space, Room, Message, Person, VoiceSession, File)
shared/     → design system, ui primitives, config, lib, api client, hooks, types
```

### Slice rules
- A `feature` owns its state, API calls, and UI for one capability. It exposes a public API via
  `index.ts` (`@/features/voice`); internals are private.
- `entities` expose model types + small components (e.g. `<PersonCard/>`); `features` compose
  them.
- `widgets` are screen-level compositions used by `app`/`processes`.
- `shared` is dependency-free of higher layers; no business logic here.
- **No cross-feature imports except through public APIs.** Enforced by ESLint `bound-element-types`
  + path aliases.

## State & data
- **Server state:** TanStack Query (rooms, messages, people, files) — caching, optimistic updates,
  background refetch, cursors.
- **Realtime state:** a single WebSocket client (`features/realtime`) pushing events into a tiny
  event bus; Query caches are invalidated/patched from events. Presence/typing/voice-state live
  in a `presenceStore` (Zustand) for high-frequency, non-persistent state.
- **UI state:** Zustand stores scoped per feature (canvas zoom, palette open, dock visibility).
  No global mega-store.
- **Canvas/physics:** the spatial layout engine is isolated in `features/canvas` (force layout,
  parallax, zoom camera) and treated as a pure module with a declarative API.

## Rendering & performance
- Canvas rendered with absolutely-positioned, transformed DOM (not `<canvas>` for rooms/people) so
  they remain accessible (ARIA, focus) and crisp. Heavy particle/effects use a backing `<canvas>`
  layer only for ambient light/particles.
- `framer-motion` for transforms; `layout` animations for reflow. `will-change` managed; virtualize
  the MessageRiver (`@tanstack/react-virtual`).
- 60fps target; voice ring & breathing via `useAnimationFrame` reading smoothed WebRTC stats.
- Code-split per zoom level (constellation vs space vs room) + per feature.

## Tauri integration
- Tauri shell: custom transparent titlebar, vibrancy, global hotkeys, tray, autoupdate, secure
  IPC for native dialogs + deep links + file system + notifications.
- WebRTC runs in the webview; signaling over the WS through `nexus-signaling`.
- A `features/native` abstraction wraps Tauri APIs so the web build degrades gracefully.

## Routing
- Not URL-path routed like a website; **state-driven zoom levels** in the canvas store. Deep
  links (`nexus://space/<id>/room/<id>`) set the camera target. Back/forward map to zoom history.
- This is deliberate: Nexus is an *app*, not a document site.

## Testing strategy
- Vite + Vitest for unit/component; React Testing Library.
- Motion/interaction tested with `@testing-library/user-event`.
- Visual regression: Storybook per component (design system) + Chromatic (CI).
- E2E: Playwright against the web build (Tauri uses the same web bundle).
- Type coverage: `tsc --noEmit` gate in CI.
