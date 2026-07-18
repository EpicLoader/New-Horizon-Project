import { create } from "zustand";
import type { AccentName } from "@/shared/types/domain";

interface UiState {
  paletteOpen: boolean;
  peopleLayerOpen: boolean;
  dockVisible: boolean;
  /** whether self is in a voice session (ambient) */
  selfInVoice: boolean;
  selfMuted: boolean;
  selfDeafened: boolean;
  selfSharing: boolean;
  selfCamera: boolean;
  /** global accent preview (used at constellation level with no space) */
  globalAccent: AccentName;

  setPalette: (v: boolean) => void;
  togglePalette: () => void;
  setPeopleLayer: (v: boolean) => void;
  togglePeopleLayer: () => void;
  setDockVisible: (v: boolean) => void;
  setSelfMuted: (v: boolean) => void;
  setSelfDeafened: (v: boolean) => void;
  setSelfSharing: (v: boolean) => void;
  setSelfCamera: (v: boolean) => void;
  setSelfInVoice: (v: boolean) => void;
}

export const useUi = create<UiState>((set) => ({
  paletteOpen: false,
  peopleLayerOpen: false,
  dockVisible: false,
  selfInVoice: false,
  selfMuted: false,
  selfDeafened: false,
  selfSharing: false,
  selfCamera: false,
  globalAccent: "aurora",

  setPalette: (v) => set({ paletteOpen: v }),
  togglePalette: () => set((s) => ({ paletteOpen: !s.paletteOpen })),
  setPeopleLayer: (v) => set({ peopleLayerOpen: v }),
  togglePeopleLayer: () => set((s) => ({ peopleLayerOpen: !s.peopleLayerOpen })),
  setDockVisible: (v) => set({ dockVisible: v }),
  setSelfMuted: (v) => set({ selfMuted: v }),
  setSelfDeafened: (v) => set({ selfDeafened: v }),
  setSelfSharing: (v) => set({ selfSharing: v }),
  setSelfCamera: (v) => set({ selfCamera: v }),
  setSelfInVoice: (v) => set({ selfInVoice: v }),
}));
