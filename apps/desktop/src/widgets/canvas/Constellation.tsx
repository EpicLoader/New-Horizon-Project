import { useMemo } from "react";
import { motion } from "framer-motion";
import { useWorld } from "@/features/realtime/worldStore";
import { useCamera } from "@/features/canvas/cameraStore";
import { SpaceCluster } from "@/entities/space/SpaceCluster";
import { layoutSpaces } from "@/features/canvas/layout";
import { useElementSize } from "@/shared/lib/useSize";

/** Level 0 — the Constellation: all Spaces as luminous clusters. */
export function Constellation() {
  const spaces = useWorld((s) => s.spaces);
  const enterSpace = useCamera((s) => s.enterSpace);
  const { ref, size } = useElementSize<HTMLDivElement>();

  const positioned = useMemo(
    () => (size.width ? layoutSpaces(spaces, size) : []),
    [spaces, size],
  );

  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      {/* ambient starfield / depth */}
      <AmbientStars />

      <div className="relative h-full w-full">
        {positioned.map(({ space, x, y }, i) => (
          <motion.div
            key={space.id}
            className="absolute"
            initial={{ opacity: 0, scale: 0.8, x: x - 115, y: y - 130 }}
            animate={{ opacity: 1, scale: 1, x: x - 115, y: y - 130 }}
            transition={{ type: "spring", stiffness: 120, damping: 24, delay: i * 0.06 }}
          >
            <SpaceCluster space={space} index={i} onEnter={() => enterSpace(space.id)} />
          </motion.div>
        ))}
      </div>

      {/* constellation hint */}
      <div className="pointer-events-none absolute inset-x-0 top-1/3 flex flex-col items-center text-center">
        <motion.h1
          className="font-display text-display-lg text-ink-primary/90"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 0.85, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Your universe
        </motion.h1>
        <motion.p
          className="mt-1 text-body-md text-ink-tertiary"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          transition={{ delay: 0.35 }}
        >
          Fly into a Space to see its rooms.
        </motion.p>
      </div>
    </div>
  );
}

function AmbientStars() {
  // deterministic pseudo-starfield for depth (very subtle)
  const stars = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        x: (i * 97) % 100,
        y: (i * 53) % 100,
        s: 0.5 + ((i * 13) % 10) / 10,
        d: (i % 7) * 0.4,
      })),
    [],
  );
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {stars.map((st) => (
        <motion.span
          key={st.id}
          className="absolute rounded-full bg-white"
          style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: st.s }}
          animate={{ opacity: [0.1, 0.5, 0.1] }}
          transition={{ duration: 4 + st.d, repeat: Infinity, delay: st.d }}
        />
      ))}
    </div>
  );
}
