# 05 — Design System

The visual language of Nexus. Dark-first, glass, organic, lit by per-Space accents.

## Foundations

### <a name="color"></a>Color palette

**No pure black.** Depth is built from a warm-cool charcoal ramp with light, not from #000.

| Token              | Hex       | Use |
|--------------------|-----------|-----|
| `bg.void`          | `#08090D` | Furthest back; the "space" behind everything. |
| `bg.deep`          | `#0B0D13` | Canvas base. |
| `bg.surface`       | `#12141C` | Room fill / cards at rest. |
| `bg.surface-raised`| `#171A24` | Hovered/elevated cards. |
| `bg.glass`         | `rgba(20,23,32,0.55)` | Glassmorphic panels (with blur). |
| `border.hairline`  | `rgba(255,255,255,0.06)` | 1px separators. |
| `border.glass`     | `rgba(255,255,255,0.10)` | Glass edges. |
| `text.primary`     | `#ECEEF4` | Primary text. |
| `text.secondary`   | `#A6ABBA` | Secondary. |
| `text.tertiary`    | `#6B7185` | Tertiary / placeholders. |
| `text.disabled`    | `#424757` | Disabled. |

**Neutral/structural accents (global, not Space-scoped):**

| Token         | Hex       | Meaning |
|---------------|-----------|---------|
| `accent.voice`| `#3DD68C` | Voice active / speaking. |
| `accent.unread`| `#6EA8FF`| Unread pull. |
| `accent.mention`| `#FFB454`| Mention / needs-you. |
| `accent.danger`| `#FF6B6B`| Destructive / urgent. |
| `accent.ai`   | `#B794FF` | AI presence / actions. |

**Per-Space accent (the key idea):** each Space owns a hue that lights its whole canvas. The
default Space palette:

| Name    | Hex       | Vibe |
|---------|-----------|------|
| Aurora  | `#6EA8FF` | Cool blue — focus. |
| Ember   | `#FF8A5C` | Warm — energy. |
| Verdant | `#4FD1A1` | Calm green. |
| Violet  | `#B794FF` | Creative. |
| Rose    | `#FF7AA8` | Social. |
| Solar   | `#FFC24D` | Bright / announcements. |

Accent light is applied as **soft radial gradients + tinted shadows + ring strokes**, never as
flat fills on large surfaces. Lighting is meaningful (P6).

### <a name="typography"></a>Typography

- **Primary:** `Inter` (variable). UI, body, labels.
- **Display:** `Manrope` (variable). Space names, room titles, big numbers.
- **Mono:** `JetBrains Mono` / SF Mono fallback. Code, timestamps, keys.
- Apple system fallback (`-apple-system`, `SF Pro`) on macOS for native feel.

Type scale (desktop, rem):

| Role          | Size | Weight | LH  | Tracking |
|---------------|------|--------|-----|----------|
| display.xl    | 2.5  | 700    | 1.1 | -0.02em  |
| display.lg    | 1.75 | 700    | 1.15| -0.01em  |
| title.md      | 1.125| 600    | 1.3 | 0        |
| body.md       | 0.9375| 450   | 1.5 | 0        |
| body.sm       | 0.8125| 450  | 1.5 | 0        |
| label.md      | 0.75 | 550    | 1.2 | +0.02em  |
| mono.sm       | 0.75 | 450    | 1.4 | 0        |

Numeric figures: tabular-nums for counts/timestamps. No all-caps shouting; labels are
sentence-case with a hair of positive tracking.

### Shape & elevation

- Radii: `sm 10 · md 16 · lg 22 · xl 28 · pill 999`. Rooms and panels use `lg/xl`. Avatars `pill`.
- Shadows are **tinted**, not gray: `0 8px 30px rgba(<space-accent>, 0.18)` plus a neutral
  `0 2px 8px rgba(0,0,0,0.35)`. Elevation implies light source from above.
- Glass: `backdrop-blur(24px) saturate(140%)` over `bg.glass` with a 1px `border.glass` top-edge
  highlight. Use only for *floating* objects (dock, palette, banners), never large static areas.

### Spacing scale (4pt)
`2 · 4 · 6 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 56 · 72`. Canvas gaps use 24–56; dense lists 4–8.

### Iconography
- Single source: `lucide-react` (geometric, consistent stroke 1.5–2px).
- Voice/AI use custom animated SVG marks (rings, pulses) — not generic icons.
- No emoji as UI affordances (presence can use them as *data*, not chrome).

## <a name="components"></a>Component library (core set)

Each is built once in `packages/ui` (or `src/shared/ui`) and reused.

| Component         | Purpose | Key behaviors |
|-------------------|---------|---------------|
| `Room`            | The Living Room object on the canvas | shows occupants, voice ring, unread glow, AI summary chip; draggable; expands on activate. |
| `SpaceCluster`    | A Space's group of rooms at L0/L1 | force layout; accent lighting; breathing drift. |
| `LivingCard`      | A person card | broadcasts presence; ripples on typing; glows on speaking; drag source. |
| `VoiceRing`       | Orbital voice visualization | avatars orbit; speaking → light pulse; idle → dim. |
| `MediaStage`      | Screen share / video centerpiece | expands center; participants orbit; chat docks to rail. |
| `MessageRiver`    | The chat flow | person-anchored messages; ambient date dividers; summary banners. |
| `MessageItem`     | Single message | avatar+name+content+reactions radial; hover reveals actions. |
| `Composer`        | Message input | inline AI affordances; ⌘↩ send; markdown; slash commands. |
| `CommandPalette`  | ⌘K omnipresent nav/AI | fuzzy + NL commands; frecency; keyboard-first. |
| `PeopleLayer`     | ⌘\ overlay | fluid grid of living cards; filter; drag. |
| `Dock`            | Floating control dock | Self orb, mic, deafen, share, camera, AI, notifs; auto-hide. |
| `Breadcrumb`       | Top zoom-out nav | `Nexus › Space › Room`; click crumb = zoom out. |
| `GlassPanel`      | Reusable glass container | blur + hairline + tinted shadow. |
| `SummaryBanner`   | AI catch-up banner | top of room; jump-to-message links. |
| `AIThread`        | Inline AI result card | summarize/translate/rewrite output; accept/discard. |
| `ReactionRadial`  | Hold-message quick reactions | radial flick menu. |
| `Toasts`          | Undo / confirmations | bottom-center; auto-dismiss; reversible. |
| `PresenceDot`     | Status indicator | color + pulse encodes presence. |

### Theming
- Tokens live in `tailwind.config` + CSS variables; Space accent is injected at runtime as
  `--space-accent` on the Space root, so every component automatically inherits the room's light.
- `data-urgency` attributes drive light intensity (unread/mention/voice) without new components.

## Visual do/don't
- ✅ Tinted shadows, hairline borders, glass on floats, breathing motion, accent as light.
- ❌ Flat #000, gray drop-shadows, full-bleed accent fills, hard 90° corners on rooms, badge walls.
