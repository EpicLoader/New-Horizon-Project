# 03 — Navigation System

This is the heart of what makes Nexus *not Discord*. Read it twice.

## The paradigm: Zoomable Spatial Canvas

Nexus is a single **infinite canvas** rendered with real depth (parallax layers, blur, scale).
You don't browse a tree — you **fly through a space**. There are three canonical zoom levels,
and you move between them with scroll, pinch, hotkeys, or click.

```
Level 0  CONSTELLATION     — all your Spaces as clusters, birds-eye.
Level 1  SPACE             — one Space: its rooms arranged in a living cluster.
Level 2  ROOM              — one Room fills the viewport: chat + voice + media converge.
```

### Level 0 — Constellation (Home)
- Each Space is a soft glowing **cluster** of its rooms (miniature).
- Spaces drift very slowly (breathing). Active Spaces are brighter.
- Unread rooms inside a cluster emit faint light leaks; voice-active clusters pulse.
- Click / scroll-forward / press `Space name` in palette → dive into Level 1.

### Level 1 — Space
- The Space's rooms are full **Living Room objects** arranged by a force layout:
  - rooms with shared activity cluster together;
  - voice/stream rooms pull toward the center;
  - unread/mentioned rooms glow and slightly enlarge.
- The Space's **accent light** washes the whole canvas (subtle radial gradient).
- Rooms can be dragged to re-pin; the layout remembers your pins and auto-arranges the rest.
- Search/filter bar floats top-center; narrows rooms live.
- Click a room, or press its hotkey → dive to Level 2.

### Level 2 — Room
- The selected room **expands** to fill the viewport with a depth transition (others blur & recede).
- Inside: the **message river** flows center; **voice ring** orbits the active voice session;
  **stream/share** expands into a media stage when present.
- A minimal breadcrumb (`Nexus › Aurora › Design Lounge`) floats top; click any crumb to zoom out.
- Escape / scroll-back / ⌘↑ → return to Level 1; ⌘⌥↑ → all the way to Level 0.

## Zoom mechanics
- **Zoom is continuous, not stepped.** You can stop between levels (e.g. see a Space and peek at
  one room simultaneously as a floating preview).
- Kinetic, spring-based. Momentum carries slightly past target then settles (organic).
- Keyboard: `⌘↑/↓` zoom out/in; `⌘1/2/3` jump to levels 0/1/2; `J/K` next/prev room; `⌘\` toggle
  people layer.

## The Command Palette (⌘K) — universal entry
Raycast-style, omnipresent. The *real* nav for power users.
- Fuzzy matches: Rooms, Spaces, People, Files, Messages, **AI actions**.
- `> summarize this room` · `> jump to Maya` · `> find figma files from last week` · `> start voice
  in Design Lounge` — natural-language commands resolved by AI.
- Recent + frecency ranked. Keyboard-only operation is the default.

## The People Layer (⌘\)
- A translucent overlay above the current level: every person as a living card in a fluid grid.
- Filter by presence status, by Space, by "in voice with me."
- Drag a person onto a room to invite/mention; drag onto the canvas to start a DM room.

## Floating Dock
- A small, auto-hiding dock bottom-center (desktop) with: Self orb (presence picker), mic, deafen,
  screen-share, camera, AI, notifications. Appears on hover or hotkey (`⌘D`), fades otherwise.
- No persistent left/right sidebar. Ever.

## Breadcrumb + back affordance
- Minimal top breadcrumb is the only persistent text nav. It doubles as zoom-out controls.

## What navigation is *not*
- No left vertical server rail.
- No middle channel list column.
- No hamburger of servers.
- No tab bar of DMs.
- These are intentionally impossible in the layout system.
