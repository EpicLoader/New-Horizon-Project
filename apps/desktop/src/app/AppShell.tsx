import { Canvas } from "@/widgets/canvas/Canvas";
import { TopBar } from "@/widgets/topbar/TopBar";
import { Dock } from "@/widgets/dock/Dock";
import { CommandPalette } from "@/widgets/command-palette/CommandPalette";
import { PeopleLayer } from "@/widgets/people-layer/PeopleLayer";
import { useMockRealtime } from "@/features/realtime/useMockRealtime";
import { useKeyboardShortcuts } from "./useKeyboardShortcuts";

/** Application shell — composes the spatial canvas + overlays. */
export function AppShell() {
  useMockRealtime();
  useKeyboardShortcuts();

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-void">
      {/* base depth wash */}
      <div aria-hidden className="pointer-events-none absolute inset-0 space-wash opacity-60" />

      <Canvas />
      <TopBar />
      <Dock />
      <CommandPalette />
      <PeopleLayer />
    </div>
  );
}
