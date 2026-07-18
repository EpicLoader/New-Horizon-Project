# 02 — Information Architecture

Nexus has **four primary object types** and one ambient intelligence layer. Everything else is a
property of these.

## Object model

```
Space  ──┬── Living Room ──┬── Message
         │                 ├── Voice session
         │                 ├── Stream / screen share
         │                 ├── File
         │                 └── Thread (side-room)
         │
         ├── Member (Space-scoped person)
         │
         └── AI presence (one per room, ambient)

Person  ── global identity, owns presence & living card, lives across Spaces

Self    ── the user's own presence orb, moves through the canvas
```

## The four object types

### 1. Space (community)
- Replaces "server."
- Has: name, accent color (drives its ambient light), icon, member set, room set.
- Visually: a **cluster** of rooms floating together with shared lighting.
- Scopes: permissions, roles, AI knowledge base, file storage namespace.

### 2. Living Room (conversation)
- Replaces "channel."
- Has a **kind** that changes its behavior, not just its icon:
  | Kind       | Behavior |
  |------------|----------|
  | `lounge`   | Open chat + optional ambient voice. Default room. |
  | `voice`    | Voice-first; chat is secondary rail. |
  | `stream`   | Screen/video share is the centerpiece. |
  | `project`  | Threaded, file-heavy, AI summarization prioritized. |
  | `thread`   | A side-room branched from a message (ephemeral or pinned). |
- State shown on the object itself: occupants, activity, voice ring, unread, AI summary.
- Rooms can **float, cluster, collapse, merge** (see navigation).

### 3. Person (member)
- Global identity, per-Space display name & roles.
- Owns a **living card** that broadcasts rich presence:
  `typing · speaking · streaming · screen-sharing · ai-available · busy · away · gaming · coding · listening · in-call`
- Presence is the heartbeat of the product (P1, P3).

### 4. AI presence
- One ambient AI per room, plus a global AI reachable via Command Palette.
- Not a member; a **light**. It acts, it doesn't converse unless invoked.
- Capabilities: summarize, translate, rewrite, transcribe, recall, find, suggest, generate notes.

## Relationships & cardinality

- Space **1—N** Room ; Room **1—N** Message ; Room **0..1** VoiceSession.
- Person **N—M** Space (membership) ; Person **1—1** Presence (real-time).
- Message **0..1** Thread (a Thread is itself a Room of kind `thread` with a `parent_id`).
- VoiceSession **N—M** Person (participants) ; Participant **0..1** Stream.

## Global layers (not Spaces)

These exist above/outside Spaces:

- **People layer** — all people you know across Spaces; searchable, draggable onto rooms.
- **DMs** — modeled as private Rooms of a hidden "Personal Space" so the same engine drives them.
- **Command Palette** — global; reaches into every Space, Room, Person and AI action.
- **Notifications** — a unified ambient stream; surfaced as light, not a list, until summoned.
- **Settings / Profile / Storage** — global surfaces.

## What is deliberately *not* an object

- **No "category" / "folder" grouping.** Grouping is emergent via clustering, not declared.
- **No "server categories."** Spaces cluster rooms by *similarity of activity*, computed, not
  curated (users can pin/override).
- **No "roles" as top-level nav.** Roles are a property of membership, surfaced contextually.
