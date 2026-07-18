# 06 — Motion System

Motion is information in Nexus (P3). It must be felt, not noticed — except when it needs to
signal something.

## Principles
1. **Organic, not mechanical.** Springs over linear/ease-in-out. Things settle with a tiny
   overshoot, like physical objects.
2. **Energy follows attention.** Resting = slow, dim, low-frequency. Focused = faster, brighter.
3. **Depth through parallax.** Background layers move at 0.3×, mid at 0.6×, foreground at 1×.
4. **Continuous, never looping-noisy.** Breathing cycles are 6–9s, amplitude tiny (1–2% scale).
5. **Respect `prefers-reduced-motion`.** All breathing/parallax collapses to instant or fade.

## Spring presets (Framer Motion)
```ts
export const spring = {
  snappy:   { type:'spring', stiffness:520, damping:34, mass:0.9 }, // UI taps, palette
  smooth:   { type:'spring', stiffness:220, damping:30, mass:1.0 }, // room expand, panels
  gentle:   { type:'spring', stiffness:120, damping:26, mass:1.2 }, // canvas drift, clustering
  bounce:   { type:'spring', stiffness:420, damping:18, mass:1.0 }, // reactions, joins
};
```

## Duration scale (for non-spring transitions)
`instant 0 · fast 140ms · base 220ms · slow 360ms · cinematic 620ms`.
Use springs for transforms; use `base` for opacity/color fades.

## Signature motions

### Breathing
- Rooms & living cards: `scale 1 → 1.012 → 1`, 7s ease-in-out, staggered phase per object so the
  canvas never pulses in sync. Amplitude scales with activity (voice-active room breathes bigger).

### Voice light pulse
- Speaking participant: ring `boxShadow` intensity ramps with audio level (WebRTC `audioLevel`),
  60fps via `useAnimationFrame` mapped to a smoothed envelope. Color = `accent.voice`. Idle
  participants: ring opacity drops to 0.35.

### Zoom transition (the core gesture)
- L0→L1→L2: a single continuous camera transform. Selected cluster/room scales up & centers while
  siblings blur (filter blur 0→14px) and recede (opacity 1→0.15, scale 1→0.9). Duration ~520ms
  on `smooth`. The room "opens" rather than "loads."

### Room expand (L1→L2)
- Canvas rooms fly to edges; selected room's content (chat/voice) crossfades in with a slight
  upward translate (16px). Voice ring repositions to orbit the room interior.

### Typing ripple
- Living card: a thin ring expands outward and fades, 1.2s loop while `isTyping`. Subtle, never
  frantic.

### Joining voice
- Self orb travels along a gentle arc into the voice ring; on arrival emits a soft light pop
  (`bounce`). Leaving reverses the arc.

### Reactions
- Flick a reaction → emoji/particle flies upward along a slight curve, floats 2s, fades. Uses
  `bounce` spring on launch.

### AI appearance
- AI cards/banner fade+blur-in (blur 8→0, opacity 0→1, 360ms) with a faint violet glow pulse —
  communicating "this was synthesized," distinct from human content.

### Drag & cluster
- Dragging a room: it lifts (scale 1.04, stronger shadow) and casts a soft target-glow where it
  will land. Release → `gentle` spring into place; neighbors reflow.

### Notifications as light
- New unread: room's glow ramps over 400ms then breathes. No number pop. If mentioned:
  `accent.mention` flash (200ms) then settles to steady glow.

## Reduced motion
- All breathing, parallax, ring pulses, reaction flights → replaced by static state (glow stays,
  motion removed). Zoom transitions become `base` opacity+scale with no blur drift. Never remove
  *information*, only *motion*.
