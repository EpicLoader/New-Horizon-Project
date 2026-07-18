# 04 — User Flows

Canonical flows with action counts. Each targets the P5 "one action, not five" principle.

## F1 — First run → enter a conversation
1. Launch app → Constellation (Level 0) with an onboarding Space seeded.
2. Click the Space cluster → dive to Level 1.
3. Click a glowing room → dive to Level 2 (chat visible, voice joinable).
- **3 actions**, zero instructions. Onboarding tooltips are ambient and dismissible.

## F2 — Join voice
- *In a room (Level 2):* click the room's voice ring → you're in. (1 action)
- *From anywhere:* ⌘K → `join voice in <room>` → Enter. (2 actions)
- Your Self orb flies into the ring; mic pill floats. Speaking emits light. Leaving = click ring
  again or `⌘⇧M` toggle. (1 action)

## F3 — Catch up after time away
- Open app → Constellation. Each Space cluster shows an **AI summary chip** ("3 rooms need you").
- Dive into a Space → each unread room shows a one-line AI summary on its object.
- Dive into a room → top banner: "While you were away: 18 msgs, 2 decisions, Maya asked you Q3."
- Click a summary item → jumps to the exact message. **Glanceable, not scrollable.**

## F4 — Start a screen share / stream
- In a room with voice joined: press `⌘⇧S` or Dock → share → pick screen/window.
- A **media stage** materializes center; chat river docks to a side rail; viewers' avatars orbit.
- Stop = one click on the share pill. (1 action)

## F5 — Send a message that's smarter
- Type → the composer shows inline AI affordances (subtle, on hover/focus):
  - `rewrite` · `shorten` · `translate →` · `make friendly` · `fix grammar`.
- ⌘↩ sends; ⌘⇧↩ opens AI rewrite palette on the current draft.
- Reactions are a quick radial (hold message → flick), not a row of buttons.

## F6 — Find something from weeks ago
- ⌘K → type natural language: `the figma link Maya shared last sprint`.
- AI returns ranked results with context + "jump" buttons. Enter → opens the message in its room.

## F7 — Create a Space
- ⌘K → `new space` → name + accent + icon in one inline form → Enter. Space cluster materializes
  with a first `lounge` room. You're dropped at Level 1. (one palette invocation)

## F8 — Create a room
- At Level 1: double-click empty canvas, or ⌘K → `new room`. Inline card: name + kind. Enter.
- Room floats in, auto-clustered. (1 action)

## F9 — Branch a thread (side-room)
- Hover a message → `thread` action → a **side-room** slides out as a depth layer (not a right
  rail). It's a real Room (kind `thread`) linked to the parent message. Close = it folds back.

## F10 — Move a conversation to voice
- In a text room: someone clicks the voice ring → room becomes "voice-active"; others' living cards
  show `in voice`. Text continues as a rail. No context switch, no new window.

## F11 — Drag a person into a room
- ⌘\ (people layer) → drag Maya's card onto Design Lounge → offers: mention / invite / DM.
- Drop = action performed with a satisfying fly-in animation.

## F12 — Dismiss / snooze attention
- A room pulling your eye too hard? Right-click (or ⌘. on a room) → `dim until mentioned` /
  `snooze 1h`. Its light recedes. Attention is *controllable*, not imposed.
