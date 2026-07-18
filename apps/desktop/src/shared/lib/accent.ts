import type { AccentName } from "@/shared/types/domain";

/** Canonical accent hex per docs/05-design-system.md. */
export const ACCENT_HEX: Record<AccentName, string> = {
  aurora: "#6EA8FF",
  ember: "#FF8A5C",
  verdant: "#4FD1A1",
  violet: "#B794FF",
  rose: "#FF7AA8",
  solar: "#FFC24D",
};

export const ACCENT_NAMES = Object.keys(ACCENT_HEX) as AccentName[];

/** Inject a Space's accent as CSS vars on a root element (the canvas driver). */
export function applySpaceAccent(el: HTMLElement | null, accent: AccentName) {
  if (!el) return;
  const hex = ACCENT_HEX[accent];
  el.style.setProperty("--space-accent", hex);
  el.style.setProperty(
    "--space-accent-soft",
    `color-mix(in oklab, ${hex} 14%, transparent)`,
  );
}

/** Build a soft radial gradient string lit by an accent. */
export function accentGlow(hex: string, intensity = 0.4): string {
  return `0 0 28px color-mix(in oklab, ${hex} ${Math.round(
    intensity * 100,
  )}%, transparent)`;
}

/** Deterministic person avatar gradient from a hue. */
export function avatarGradient(hue: number): string {
  return `linear-gradient(135deg, hsl(${hue} 70% 62%), hsl(${(hue + 38) % 360} 72% 48%))`;
}

/** Initials from a display name. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}
