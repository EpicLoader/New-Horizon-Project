# Nexus — Design & Architecture Documentation

> A desktop-first communication platform for 2030. Spatial, alive, ambient.
> This is the canonical design record. Every implementation decision traces back here.

## How to read this

These documents are ordered so each builds on the previous. Start at `00`, end at `18`.
The implementation (`apps/desktop`, `services/nexus-api`) is the executable expression of these pages.

## Index — maps to the 26 requested deliverables

| #  | Deliverable                 | Document                              |
|----|-----------------------------|---------------------------------------|
| 01 | Product vision              | [00-product-vision.md](./00-product-vision.md) |
| 02 | UX principles               | [01-ux-principles.md](./01-ux-principles.md)   |
| 03 | Information architecture    | [02-information-architecture.md](./02-information-architecture.md) |
| 04 | Navigation system           | [03-navigation-system.md](./03-navigation-system.md) |
| 05 | User flows                  | [04-user-flows.md](./04-user-flows.md)         |
| 06 | Complete Design System      | [05-design-system.md](./05-design-system.md)   |
| 07 | Color palette               | [05-design-system.md](./05-design-system.md#color) |
| 08 | Typography                  | [05-design-system.md](./05-design-system.md#typography) |
| 09 | Component library           | [05-design-system.md](./05-design-system.md#components) |
| 10 | Motion system               | [06-motion-system.md](./06-motion-system.md)   |
| 11 | Desktop layout              | [07-layouts.md](./07-layouts.md#desktop)       |
| 12 | Mobile layout               | [07-layouts.md](./07-layouts.md#mobile)        |
| 13 | Tablet layout               | [07-layouts.md](./07-layouts.md#tablet)        |
| 14 | Voice UX                    | [08-voice-ux.md](./08-voice-ux.md)             |
| 15 | AI UX                       | [09-ai-ux.md](./09-ai-ux.md)                   |
| 16 | Interaction principles      | [10-interaction-accessibility.md](./10-interaction-accessibility.md) |
| 17 | Accessibility               | [10-interaction-accessibility.md](./10-interaction-accessibility.md#a11y) |
| 18 | Backend architecture        | [11-backend-architecture.md](./11-backend-architecture.md) |
| 19 | Frontend architecture       | [12-frontend-architecture.md](./12-frontend-architecture.md) |
| 20 | Folder structure            | [13-folder-structure.md](./13-folder-structure.md) |
| 21 | Database schema             | [14-database-schema.md](./14-database-schema.md) |
| 22 | API structure               | [15-api-structure.md](./15-api-structure.md)   |
| 23 | WebRTC architecture         | [16-webrtc-architecture.md](./16-webrtc-architecture.md) |
| 24 | Authentication              | [17-auth-security.md](./17-auth-security.md)  |
| 25 | Security model              | [17-auth-security.md](./17-auth-security.md#security) |
| 26 | Development roadmap         | [18-roadmap.md](./18-roadmap.md)               |

## One-paragraph summary

Nexus replaces the **server → channel tree** with a **zoomable spatial canvas**: communities are
*Spaces* (luminous clusters), conversations are *Living Rooms* (floating glass objects that show
people, activity, voice, unread and an AI summary at a glance). You navigate by **flying through
depth**, not by expanding tree nodes. Voice doesn't open a window — people simply *become alive*
(pulsing rings, emitted light). Messages are person-centric: every member has a **living card**
broadcasting presence (typing, speaking, streaming, coding…). AI is **ambient**, not a chatbot — it
lives in every room, surfaces via a Raycast-style command palette, and proactively summarizes,
translates, transcribes and recalls. Dark-first, glass, organic motion, per-Space accent lighting.
React + TypeScript + Tailwind + Framer Motion + Tauri on the client; Go + WebSocket + WebRTC +
gRPC + Redis + PostgreSQL behind it.
