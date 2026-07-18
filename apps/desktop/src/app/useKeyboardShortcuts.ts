import { useEffect } from "react";
import { useUi } from "@/features/ui/uiStore";
import { useCamera } from "@/features/canvas/cameraStore";

/**
 * Global keyboard map (docs/10-interaction-accessibility.md, I3).
 * The whole product is drivable from the keyboard.
 */
export function useKeyboardShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const ui = useUi.getState();
      const cam = useCamera.getState();

      // ⌘K palette
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ui.togglePalette();
        return;
      }
      // ⌘\ people layer
      if (mod && e.key === "\\") {
        e.preventDefault();
        ui.togglePeopleLayer();
        return;
      }
      // ⌘1/2/3 zoom levels
      if (mod && (e.key === "1" || e.key === "2" || e.key === "3")) {
        e.preventDefault();
        cam.setLevel(Number(e.key) - 1 as 0 | 1 | 2);
        return;
      }
      // ⌘↑ / ⌘↓ zoom
      if (mod && e.key === "ArrowUp") {
        e.preventDefault();
        if (cam.level > 0) cam.setLevel((cam.level - 1) as 0 | 1 | 2);
        return;
      }
      if (mod && e.key === "ArrowDown") {
        e.preventDefault();
        if (cam.level < 2) cam.setLevel((cam.level + 1) as 0 | 1 | 2);
        return;
      }
      // ⌘D dock
      if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        ui.setDockVisible(true);
        return;
      }
      // ⌘⇧M toggle mute (only meaningful in voice, but allowed globally)
      if (mod && e.shiftKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        ui.setSelfMuted(!ui.selfMuted);
        return;
      }
      // Escape: back / close overlays
      if (e.key === "Escape") {
        if (ui.paletteOpen) return ui.setPalette(false);
        if (ui.peopleLayerOpen) return ui.setPeopleLayer(false);
        if (cam.level > 0) cam.back();
        return;
      }
      // J / K next/prev room at Level 1 (no mod)
      if (!mod && (e.key === "j" || e.key === "k") && cam.level === 1 && cam.spaceId) {
        // handled lazily by importing world — kept light: skip if focus in input
        const tag = (document.activeElement?.tagName ?? "").toLowerCase();
        if (tag === "input" || tag === "textarea") return;
        // emit a custom event the SpaceView could listen to; for now, no-op fallback
        return;
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
