import { create } from "zustand";
import type { Camera, ZoomLevel } from "@/shared/types/domain";

interface CameraState extends Camera {
  /** Zoom history for back/forward semantics. */
  history: Camera[];
  future: Camera[];

  go: (next: Partial<Camera>) => void;
  setLevel: (level: ZoomLevel) => void;
  enterSpace: (spaceId: string) => void;
  enterRoom: (roomId: string) => void;
  back: () => void;
  reset: () => void;
}

const initial: Camera = { level: 0, spaceId: null, roomId: null };

export const useCamera = create<CameraState>((set, get) => ({
  ...initial,
  history: [],
  future: [],

  go: (next) =>
    set((s) => {
      const current: Camera = { level: s.level, spaceId: s.spaceId, roomId: s.roomId };
      const merged: Camera = { ...current, ...next };
      // entering a deeper level clears the room when going up
      if (merged.level === 0) {
        merged.spaceId = null;
        merged.roomId = null;
      } else if (merged.level === 1) {
        merged.roomId = null;
      }
      return {
        ...merged,
        history: [...s.history, current].slice(-24),
        future: [],
      };
    }),

  setLevel: (level) => get().go({ level }),

  enterSpace: (spaceId) => get().go({ level: 1, spaceId }),

  enterRoom: (roomId) => get().go({ level: 2, roomId }),

  back: () =>
    set((s) => {
      if (s.history.length === 0) {
        // step up a level at the top of history
        if (s.level === 0) return s;
        const level = (s.level - 1) as ZoomLevel;
        const next: Camera = { level, spaceId: level >= 1 ? s.spaceId : null, roomId: level >= 2 ? s.roomId : null };
        return { ...next, history: [], future: [s, ...s.future].slice(0, 24) };
      }
      const prev = s.history[s.history.length - 1]!;
      return {
        ...prev,
        history: s.history.slice(0, -1),
        future: [{ level: s.level, spaceId: s.spaceId, roomId: s.roomId }, ...s.future].slice(0, 24),
      };
    }),

  reset: () => set({ ...initial, history: [], future: [] }),
}));
