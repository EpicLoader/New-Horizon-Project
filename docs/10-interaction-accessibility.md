# 10 — Interaction Principles & Accessibility

## Interaction principles

### I1 — Direct manipulation
Rooms, people and files are draggable objects. Drag a person onto a room = invite. Drag a file
onto a room = share. Drag a room = reposition/merge. The canvas is the interface.

### I2 — Progressive disclosure
Default state shows the least chrome. Controls appear on hover/focus/selection and vanish on
idle. Complexity is revealed by intent, not imposed up front.

### I3 — Keyboard is the substrate
- `⌘K` palette, `⌘\` people, `⌘↑/↓` zoom, `⌘1/2/3` levels, `J/K` next/prev room, `⌘↩` send,
  `⌘⇧M` mute, `⌘⇧S` share, `⌘D` dock, `⌘.` dismiss attention, `?` cheatsheet.
- Every mouse action has a keyboard equivalent. Focus rings are always visible when navigating by
  keyboard.

### I4 — Reversible & forgiving
- Undo toast on destructive actions (delete message, leave voice+room, remove member).
- Confirmations only for *irreversible* + *cross-person* actions (kick, delete Space). Everything
  else: do immediately, undo later.

### I5 — Gestures map to physics
- Scroll/pinch = zoom through depth. Drag = move. Flick = reaction. Two-finger = pan canvas.
- Gestures feel continuous (no snapping except at canonical levels, and even then with springy
  overshoot).

### I6 — Attention is controllable
- `⌘.` on a room = dim/snooze its pull. Users shape their own attention field; the app never
  forces urgency. Mentions override snooze (with a clear, calm indicator).

### I7 — Latency perception
- Optimistic UI everywhere: sending, joining voice, reacting all reflect instantly and reconcile
  in the background. Never block on the network for a visible action.

### I8 — Sound (optional, subtle)
- Ambient, low-volume, spatialized cues: a soft tone on direct mention, a hush on voice join/leave.
- Off by default. Configurable. Never for routine events.

## <a name="a11y"></a>Accessibility

### Standards
- Target **WCAG 2.2 AA** minimum, aiming for AAA on core flows (chat, voice, nav).
- Semantic HTML first; ARIA only where needed. React Aria (`@ui/widgets`) as the primitives layer.

### Visual
- Text contrast: primary ≥ 7:1 (AAA), secondary ≥ 4.5:1, large ≥ 3:1.
- Never information by color alone: presence uses color + icon + label; speaking uses light +
  scale + optional caption; urgency uses glow + motion (+ text chip).
- Minimum tap target 44×44 (touch); focus targets ≥ 24px with spacing.
- Respect `prefers-reduced-motion` (see motion doc), `prefers-contrast: more`, `prefers-color-scheme`
  (Nexus is dark-first but honors forced-contrast).
- Zoom to 200% without horizontal scroll (reflow); canvas nav offers a "list mode" escape hatch
  for users who can't use spatial zoom (accessibility fallback ≠ default, but must exist).

### Motor
- Full keyboard operability; visible focus; no keyboard traps (palette/back are always reachable).
- Timeouts adjustable or absent (presence/voice never auto-disconnect without warning).

### Cognitive
- AI summaries reduce cognitive load by design (P7). Banners are skimmable, collapsible.
- Consistent object behavior: every room behaves the same way; predictability over novelty.
- Clear labels on icons (tooltips + aria-labels); no icon-only critical actions without a label.

### Auditory
- Live captions for all voice (AI transcription). Visual indicators for speaking, join/leave,
  incoming mention. Sound is never the sole channel.

### Screen-reader / spatial fallback
- The spatial canvas exposes a **semantic tree**: Spaces → Rooms → Messages, navigable by
  headings/regions. `aria-level` mirrors zoom levels. A "List View" toggle (`⌘L`) renders the same
  data as a structured list for AT users and for anyone who prefers non-spatial nav. This is the
  one sanctioned deviation from pure spatial nav, mandated by accessibility.
