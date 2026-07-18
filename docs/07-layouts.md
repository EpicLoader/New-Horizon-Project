# 07 — Layouts

## <a name="desktop"></a>Desktop (primary target)

The whole screen is the **canvas**. There is no app chrome frame beyond the OS titlebar
(Tauri custom decoration: minimal, draggable, transparent where possible).

```
┌──────────────────────────────────────────────────────────────┐
│   Nexus › Aurora › Design Lounge            ⌘K   ◖ self ◗    │  ← breadcrumb + palette hint + self orb (top, glass, auto-hide)
│                                                                │
│                                                                │
│        ◖living room◗   ◖living room◗                          │
│       (glow, ring)       (unread)         ◖media stage◗       │  ← spatial canvas / room interior
│                                                                │
│              ◖voice ring orbits◗                              │
│                                                                │
│                                                                │
│                      ▁▁▁ dock ▁▁▁                             │  ← floating dock (auto-hide, ⌘D)
└──────────────────────────────────────────────────────────────┘
```

- **No left sidebar. No right member list.** Both are replaced by canvas + overlays.
- Top bar: glass, ~44px, holds breadcrumb (left), ⌘K palette trigger (center), Self orb + notif
  (right). Auto-hides to just the breadcrumb when idle (reappears on mouse-up/cursor to top).
- Dock: bottom-center pill, ~6 items, appears on hover-bottom or `⌘D`.
- People layer (`⌘\`) and palette (`⌘K`) are overlays, not layout regions.
- Window: target 1440×900 min, scales gracefully to 4K. Tauri native: vibrancy on macOS, Mica on
  Windows 11, transparent on Linux where supported.

### Room interior (Level 2) zones
- **Center:** MessageRiver (flexible, dominant).
- **Orbit:** VoiceRing around the room when voice is active; expands to MediaStage on share.
- **Top:** SummaryBanner (only when returning/unread).
- **Bottom:** Composer (glass, floats, expands on focus).
- **Side rail:** Only appears when a stream is active (chat docks right) or a thread is open
  (side-room docks right as a depth layer). Otherwise absent.

## <a name="tablet"></a>Tablet (1024–1366)

- Same canvas paradigm; rooms render slightly larger and fewer per view.
- Dock becomes a persistent slim bottom bar (touch needs a stable target).
- Pinch-to-zoom is the primary nav (two-finger). Breadcrumb tappable.
- People layer becomes a full-screen sheet (`⌘\`/tap people button).
- Composer expands to a larger touch keyboard area; reactions use a tap-radial (not flick).

## <a name="mobile"></a>Mobile (<820px)

Mobile is **not** a shrunk desktop. The canvas becomes a **single vertical depth-stack**:

- Level 0 = horizontal pager of Space clusters (swipe between Spaces).
- Level 1 = vertical scrollable stack of Living Room cards (still lit, still alive, still show
  presence + AI summary). Pull-to-refresh = re-fetch summaries.
- Level 2 = full-screen room: message river + voice ring (top) + composer (bottom). Swipe right
  to go back up a level.
- Dock = persistent bottom bar with the 4 essentials (mic, share, AI, notifs) — touch needs
  permanence.
- Command palette = a bottom-sheet search (still keyboard-optional, now thumb-friendly).
- Voice: tap a room's voice ring to join; the room header condenses with a live voice strip.

### Responsive strategy
- One codebase, breakpoint-driven rendering of the *same* object model. The navigation *paradigm*
  (spatial, zoomable) is preserved; the *gesture mapping* changes (mouse/scroll → touch/swipe).
- Breakpoints: `sm <640 · md 640–1024 · lg 1024–1366 · xl ≥1366`. Canvas (full paradigm) = `xl+`;
  tablet adaptation = `lg`; mobile stack = `<md`.

### Continuity
- Tauri desktop is primary. Mobile is React Native *or* a PWA in later phases (see roadmap) —
  sharing the design tokens, object model and API. The spatial model downgrades gracefully.
