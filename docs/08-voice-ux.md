# 08 — Voice UX

Voice is not a destination. It's a property of a room. **There is no call window.**

## Core model
- Each Room has at most one **VoiceSession**. Joining = adding your audio/video track to it.
- The session is visualized as a **VoiceRing**: participants' avatars orbit a soft core of light.
- The room remains fully usable (chat, files, AI) while voice is active.

## Joining & leaving
- **Join:** click the room's VoiceRing (or press the room's voice affordance, or ⌘K `join voice in
  <room>`). One action. Your Self orb arcs into the ring.
- **Leave:** click the ring again, or `⌘⇧M` toggle, or leave the room (zoom out) — departing a
  room's Level 2 *while in voice* prompts a tiny "stay in voice?" toast (reversible default).
- No "Are you sure?" dialogs. Voice is lightweight.

## Visual language
- **Speaking:** avatar emits light; ring stroke pulses with audio level (`audioLevel` from WebRTC
  stats, smoothed). Color `accent.voice`. Non-speakers dim to ~35% ring opacity.
- **Idle in voice:** gentle slow orbit; ring breathes faintly.
- **Muted:** a small hairline strike on the avatar; ring stays but desaturates.
- **Deafened:** ring contracts slightly + a faint inner dim.
- **Push-to-talk:** hold spacebar (configurable) → mic opens, light up; release → mute.

## Controls (minimal)
- A floating **mic pill** appears only when you're in voice AND you hover yourself or press the
  voice hotkey. Contains: mute, deafen, share-screen, share-camera, leave. Otherwise hidden (P4).
- No big call control bar. The Dock holds persistent mic/deafen too, but unlabeled, icon-only,
  dim until interacted.

## Video & screen share
- Camera on → your avatar in the ring becomes a **live video circle** (still orbital).
- Screen share / window share → a **MediaStage** materializes center; the ring + chat dock to a
  side rail; viewers' avatars orbit the stage. Anyone can "take the stage."
- Multiple simultaneous shares tile on the stage (fluid grid) with the active speaker highlighted.
- "Spotlight" (moderator) pins one share; others become thumbnails.

## Spatial audio (future-ready)
- WebRTC `channelOrder` + positional panning: avatars further around the ring pan accordingly,
  so a room *sounds* populated. Toggle in settings (off by default for accessibility).

## Quality & resilience
- Adaptive bitrate via simulcast (video) and Opus DTX (audio). Network degrade → video drops
  first, audio never. A faint "connection" halo on the ring communicates health (not a number).
- Echo cancellation, noise suppression, auto-gain on by default; per-device tunables in settings.

## Accessibility
- Always-visible captions toggle: live transcription (AI) appears under each speaker's avatar.
- Speaking indicator is **never color-only**: light pulse + ring scale change + (optional) caption.
- `prefers-reduced-motion`: orbit freezes (avatars grid instead); light pulse remains.
