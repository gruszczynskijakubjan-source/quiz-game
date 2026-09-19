import { useMemo } from "react";

/**
 * An animated 80s-synthwave backdrop for the Neon Arcade theme: a pseudo-3D
 * cockpit-flight effect in the style of early vector arcade games (Star
 * Wars, Elite) — a scrolling perspective grid "road" along the bottom
 * (unchanged from the original), a mirrored "ceiling" grid along the top
 * so it reads as flying through a tunnel, and pixel obstacles that rush
 * outward from the vanishing point at screen center as if flying toward
 * the viewer, occasionally answered by a muzzle-flash "shot" from the
 * bottom-center gun position. Rendered behind the whole page, independent
 * of whatever screen is showing. The same "custom in-code theme" escape
 * hatch MagicalEffectsOverlay.tsx uses for Wizarding Academy: a flat
 * Theme (colors/fonts/one animation id) can't express any of this, so
 * this theme gets one bolted on by id (theme-provider.tsx) rather than
 * widening the schema for every theme's sake.
 *
 * Every obstacle gets its own tiny generated @keyframes block (its
 * outward direction/distance is baked into the keyframes text itself,
 * since a single shared keyframes definition can't vary its end position
 * per element) — the same "generate CSS text in JS" approach the grid's
 * own scroll keyframes already uses for GRID_CELL_PX.
 */

const GRID_CELL_PX = 48;
const GRID_ROWS = 16;

const OBSTACLE_COUNT = 16;
const OBSTACLE_MIN_DISTANCE_PX = 260;
const OBSTACLE_DISTANCE_JITTER_PX = 220;
const OBSTACLE_MIN_DURATION_SECONDS = 2.2;
const OBSTACLE_DURATION_JITTER_SECONDS = 1.8;
const OBSTACLE_SIZE_PX = 10;
const RADIANS_PER_TURN = 2;
const FULL_TURN_RADIANS = Math.PI * RADIANS_PER_TURN;
const OBSTACLE_COLOR_CHOICES = ["var(--theme-accent)", "var(--theme-ink)"] as const;

interface Obstacle {
  readonly id: number;
  readonly dxPx: number;
  readonly dyPx: number;
  readonly durationSeconds: number;
  readonly delaySeconds: number;
  readonly color: string;
}

function useObstacles(): Obstacle[] {
  return useMemo(
    () =>
      Array.from({ length: OBSTACLE_COUNT }, (_unused, id) => {
        const angle = Math.random() * FULL_TURN_RADIANS;
        const distance = OBSTACLE_MIN_DISTANCE_PX + Math.random() * OBSTACLE_DISTANCE_JITTER_PX;
        const durationSeconds =
          OBSTACLE_MIN_DURATION_SECONDS + Math.random() * OBSTACLE_DURATION_JITTER_SECONDS;

        return {
          id,
          dxPx: Math.cos(angle) * distance,
          dyPx: Math.sin(angle) * distance,
          durationSeconds,
          delaySeconds: -(Math.random() * durationSeconds),
          color:
            OBSTACLE_COLOR_CHOICES[id % OBSTACLE_COLOR_CHOICES.length] ?? "var(--theme-accent)",
        };
      }),
    [],
  );
}

export function NeonArcadeBackground(): JSX.Element {
  const obstacles = useObstacles();

  const obstacleKeyframes = obstacles
    .map(
      (obstacle) => `
        @keyframes neonArcadeObstacle${obstacle.id} {
          0% { transform: translate(-50%, -50%) translate(0, 0) scale(0.15); opacity: 0; }
          12% { opacity: 1; }
          85% { opacity: 1; }
          100% { transform: translate(-50%, -50%) translate(${obstacle.dxPx}px, ${obstacle.dyPx}px) scale(3); opacity: 0; }
        }`,
    )
    .join("\n");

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
        @keyframes neonArcadeGunFlash {
          0%, 92% { opacity: 0; transform: translateX(-50%) scale(0.6); }
          95% { opacity: 1; transform: translateX(-50%) scale(1.4); }
          100% { opacity: 0; transform: translateX(-50%) scale(0.6); }
        }
        ${obstacleKeyframes}
      `}</style>

      {/* Ceiling grid — mirror of the road below, so the road reads as a tunnel flying past. */}
      <div
        style={{
          position: "absolute",
          left: "-50%",
          right: "-50%",
          top: 0,
          height: "50%",
          backgroundImage:
            "linear-gradient(var(--theme-accent) 1px, transparent 1px), linear-gradient(90deg, var(--theme-accent) 1px, transparent 1px)",
          backgroundSize: `${GRID_CELL_PX}px ${GRID_CELL_PX}px`,
          backgroundRepeat: "repeat",
          transform: `perspective(${GRID_ROWS * GRID_CELL_PX}px) rotateX(-72deg)`,
          transformOrigin: "top center",
          opacity: 0.35,
          animation: "neonArcadeGridScroll 1.1s linear infinite reverse",
        }}
      />

      {/* Obstacles rushing outward from the vanishing point — the "flying into the screen" effect. */}
      {obstacles.map((obstacle) => (
        <div
          key={obstacle.id}
          style={{
            position: "absolute",
            left: "50%",
            top: "45%",
            width: OBSTACLE_SIZE_PX,
            height: OBSTACLE_SIZE_PX,
            background: obstacle.color,
            animation: `neonArcadeObstacle${obstacle.id} ${obstacle.durationSeconds}s linear infinite`,
            animationDelay: `${obstacle.delaySeconds}s`,
          }}
        />
      ))}

      {/* Muzzle flash — the cockpit's gun firing at whatever's out there. */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          bottom: "8%",
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: "var(--theme-ink)",
          boxShadow: "0 0 12px 4px var(--theme-accent)",
          animation: "neonArcadeGunFlash 2.6s linear infinite",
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
