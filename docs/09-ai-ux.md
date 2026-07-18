# 09 — AI UX

AI is **ambient**, not a chatbot. It lives as a presence (a soft violet light) in every room and
is summoned through the Command Palette or contextual affordances. The user mostly *accepts or
dismisses* AI output; they rarely *prompt*.

## Where AI lives
1. **Per-room AI presence** — a faint `accent.ai` light in each room; pulses subtly when AI has
   something to surface.
2. **Command Palette** — `⌘K` accepts natural language: `> summarize`, `> find the api spec`,
   `> translate this room to JP`. AI actions are first-class results.
3. **Inline affordances** — hover a message: `summarize thread · translate · rewrite · recall
   context`. Hover the composer: `rewrite · shorten · make friendly · fix`.
4. **Proactive banners** — `SummaryBanner` on room entry ("While you were away…") with
   jump-to-message links.
5. **Global AI** — reachable from palette/Dock for cross-room tasks (smart search, meeting notes
   across rooms, "what did Maya decide last week?").

## Capabilities (the AI surface area)
| Capability | Trigger | Output |
|------------|---------|--------|
| Summarize room | palette / banner | bullet digest + decisions + open questions + jumps |
| Summarize unread | on room entry (proactive) | one-line-per-room chips |
| Translate | inline / palette | inline `AIThread` with orig ⇄ translation toggle |
| Rewrite message | composer affordance | 3 variants, pick → replaces draft |
| Suggest reply | hover message / palette | 3 short replies, one-click send |
| Generate meeting notes | end of voice session | auto-posted `AIThread` with attendees, decisions, action items |
| Find files / messages | palette NL search | ranked results w/ context + jump |
| Recall / answer | palette `> what did we decide about…` | cited answer w/ source jumps |
| Live transcription | voice captions toggle | per-speaker captions under avatars |
| Smart search | palette | semantic + frecency ranked across all rooms/files/people |

## Presentation principles
- **AI output is visually distinct.** Always an `AIThread` card with a violet glow edge + "AI"
  chip — never impersonates human messages. Trust requires legibility.
- **Every claim is jumpable.** Summaries link to source messages; answers cite them.
- **Always dismissible / undoable.** Accept, discard, or "show sources." Nothing AI writes is
  sent without a human action (except proactive banners, which are non-destructive views).
- **Proactive, not pushy.** Banners appear once on entry, then collapse to a chip. No toasts
  spamming the user.

## Privacy & scope
- AI runs on **per-Space knowledge** by default (it doesn't leak across Spaces you're in).
- DMs are opt-out of AI indexing (private by default).
- A clear "AI was used" indicator on any message rewritten/assisted by AI (provenance).
- Model choice (cloud / on-device for transcription) is a setting; transcription can be local-only.

## Interaction model
- The AI never initiates a *message* into chat. It only creates `AIThread` cards (ephemeral,
   pinned, or posted-by-you) and banners. This keeps humans the authors of the conversation (P1).
- "Ask AI about this" is a universal right-click/hover action on any object (message, file, room,
  person) — context-aware.
