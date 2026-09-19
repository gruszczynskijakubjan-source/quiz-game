/**
 * An animated 80s-synthwave backdrop for the Neon Arcade theme — a glowing
 * sun over a scrolling perspective grid, the classic retro-arcade look —
 * rendered behind the whole page, independent of whatever screen is
 * showing. The same "custom in-code theme" escape hatch
 * MagicalEffectsOverlay.tsx uses for Wizarding Academy: a flat Theme
 * (colors/fonts/one animation id) can't express a scrolling grid, so this
 * theme gets one bolted on by id (theme-provider.tsx) rather than widening
 * the schema for every theme's sake. A plain CSS @keyframes animation
 * (not Framer Motion) drives the grid scroll, since looping a
 * background-position offset forever is exactly what CSS animations are
 * for and needs no JS-driven re-renders.
 */

const GRID_CELL_PX = 48;
const GRID_ROWS = 16;

export function NeonArcadeBackground(): JSX.Element {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: -1,
        background:
          "linear-gradient(180deg, var(--theme-background) 0%, var(--theme-background) 40%, var(--theme-surface) 100%)",
      }}
    >
      <style>{`
        @keyframes neonArcadeGridScroll {
          from { background-position-y: 0; }
          to { background-position-y: ${GRID_CELL_PX}px; }
        }
        @keyframes neonArcadeSunPulse {
          0%, 100% { opacity: 0.55; }
          50% { opacity: 0.85; }
        }
      `}</style>

      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "14%",
          width: "32vmin",
          height: "32vmin",
          borderRadius: "50%",
          transform: "translateX(-50%)",
          background:
            "radial-gradient(circle, var(--theme-accent) 0%, var(--theme-accent) 40%, transparent 72%)",
          filter: "blur(1px)",
          animation: "neonArcadeSunPulse 3.5s ease-in-out infinite",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: "-50%",
          right: "-50%",
          bottom: 0,
          height: "55%",
          backgroundImage:
            "linear-gradient(var(--theme-accent) 1px, transparent 1px), linear-gradient(90deg, var(--theme-accent) 1px, transparent 1px)",
          backgroundSize: `${GRID_CELL_PX}px ${GRID_CELL_PX}px`,
          backgroundRepeat: "repeat",
          transform: `perspective(${GRID_ROWS * GRID_CELL_PX}px) rotateX(72deg)`,
          transformOrigin: "bottom center",
          opacity: 0.5,
          animation: "neonArcadeGridScroll 1.1s linear infinite",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.15) 0px, rgba(0,0,0,0.15) 1px, transparent 1px, transparent 3px)",
        }}
      />
    </div>
  );
}
