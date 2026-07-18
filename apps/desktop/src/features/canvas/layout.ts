import type { Room } from "@/shared/types/domain";

/**
 * Spatial layout for Living Rooms within a Space (docs/03-navigation-system.md).
 * A gentle force-ish cluster: voice/stream rooms pull toward center, the rest
 * spread in a soft spiral with deterministic jitter so layout is stable (P8).
 *
 * Returns absolute positions in a virtual canvas coordinate space (centered at 0,0).
 */
export function layoutRooms(rooms: Room[], viewport: { width: number; height: number }) {
  if (rooms.length === 0) return [] as { room: Room; x: number; y: number }[];

  const CARD_W = 260;
  const CARD_H = 200;
  const cx = viewport.width / 2;
  const cy = viewport.height / 2;

  // sort: voice/stream first (center pull), then by activity (unread/occupants)
  const ranked = [...rooms].sort((a, b) => {
    const score = (r: Room) =>
      (r.kind === "voice" || r.kind === "stream" ? -100 : 0) +
      r.occupantIds.length * -10 +
      r.unread * -1;
    return score(a) - score(b);
  });

  // golden-angle spiral placement around center
  const golden = Math.PI * (3 - Math.sqrt(5));
  const positions = ranked.map((room, i) => {
    if (i === 0) return { room, x: cx - CARD_W / 2, y: cy - CARD_H / 2 - 20 };
    const t = i;
    const radius = 200 + Math.sqrt(t) * 150;
    const angle = t * golden;
    const jitter = ((room.id.charCodeAt(2) ?? 0) % 7) - 3;
    const x = cx + Math.cos(angle) * radius - CARD_W / 2 + jitter * 8;
    const y = cy + Math.sin(angle) * radius * 0.62 - CARD_H / 2; // squashed ellipse → cluster feel
    return { room, x, y };
  });

  // clamp into viewport with padding
  const pad = 24;
  return positions.map((p) => ({
    room: p.room,
    x: Math.max(pad, Math.min(viewport.width - CARD_W - pad, p.x)),
    y: Math.max(pad + 60, Math.min(viewport.height - CARD_H - pad, p.y)),
  }));
}

/**
 * Constellation layout: position Space clusters across a wide canvas so the
 * home reads as a "digital universe" (docs/03-navigation-system.md, Level 0).
 */
export function layoutSpaces<T extends { id: string }>(
  spaces: T[],
  viewport: { width: number; height: number },
) {
  const cx = viewport.width / 2;
  const cy = viewport.height / 2;
  const golden = Math.PI * (3 - Math.sqrt(5));
  return spaces.map((space, i) => {
    if (i === 0) return { space, x: cx, y: cy };
    const radius = 220 + Math.sqrt(i) * 180;
    const angle = i * golden;
    return {
      space,
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius * 0.6,
    };
  });
}
