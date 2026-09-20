/**
 * A night-match backdrop for the Champions League theme: the view from
 * the stands, with floodlight pylons over a full bowl of crowd and the
 * pitch mown in stripes below. Rendered behind the whole page,
 * independent of whatever screen is showing.
 *
 * The animated hook is the wave going round the ground — the thing a
 * crowd does that nothing else does — with camera flashes popping in the
 * stand and the floodlight haze breathing behind them. A stadium that
 * held still would read as a photograph of one.
 *
 * The pitch is drawn as bands that compress toward the horizon rather
 * than as a plane under `rotateX`: this scene needs no depth beyond the
 * stripes themselves, and the 3D route cost Neon Arcade a long fight
 * with masks and filters on a very tall transformed element.
 *
 * The crowd is one `<pattern>` of dots used twice — once as the stand's
 * own fill, once as the mask the wave is drawn through — so the wave
 * lights individual spectators instead of sweeping a bar of colour
 * across them. Thousands of real nodes would be the obvious way to do
 * that and would cost thousands of nodes.
 */

const VIEW_BOX = "0 0 1200 700";

/** Where the stand meets the pitch. Everything above is crowd, everything below is grass. */
const HORIZON_Y = 300;

/** The bowl: a stand that rises at the sides, seen slightly from within it. */
const STAND_PATH = "M 0 300 L 0 152 Q 600 96, 1200 152 L 1200 300 Z";

/** Advertising hoardings along the touchline — the amber ribbon that dates every European night. */
const HOARDING_Y = "292";
const HOARDING_HEIGHT = "22";

/**
 * Stripe boundaries from the near touchline up to the horizon, spaced so
 * each band is shorter than the one before it. Perspective is the whole
 * reason a mown pitch reads as a pitch and not as a set of bars.
 */
const PITCH_BANDS: ReadonlyArray<string> = [
  "700",
  "634",
  "576",
  "524",
  "478",
  "438",
  "403",
  "373",
  "348",
  "328",
  "312",
  "300",
];

/** A mower lays the pitch in alternating directions, so only every other band is shaded. */
const MOWN_BAND_STRIDE = 2;

/** Pitch markings, in the same compressed perspective as the bands. */
const HALFWAY_Y = "438";
const CENTRE_CIRCLE = { cx: "600", cy: "438", rx: "168", ry: "42" };
const FAR_TOUCHLINE_Y = "314";

interface Floodlight {
  readonly id: number;
  readonly x: number;
  readonly hazeDelaySeconds: number;
}

const FLOODLIGHTS: ReadonlyArray<Floodlight> = [
  { id: 0, x: 138, hazeDelaySeconds: 0 },
  { id: 1, x: 436, hazeDelaySeconds: -2.4 },
  { id: 2, x: 764, hazeDelaySeconds: -4.1 },
  { id: 3, x: 1062, hazeDelaySeconds: -6.3 },
];

const PYLON_HEAD_Y = 74;
const PYLON_LAMP_HALF_HEIGHT = 9;
const BEAM_HEAD_HALF_WIDTH = 20;
const BEAM_FOOT_HALF_WIDTH = 310;
const HAZE_CYCLE_SECONDS = 9;

interface Flash {
  readonly id: number;
  readonly cx: string;
  readonly cy: string;
  readonly delaySeconds: number;
}

/**
 * Camera flashes. Scattered irregularly and on unrelated delays — evenly
 * spread ones read as a string of lights rather than as a crowd taking
 * photographs.
 */
const FLASHES: ReadonlyArray<Flash> = [
  { id: 0, cx: "96", cy: "214", delaySeconds: 0 },
  { id: 1, cx: "238", cy: "178", delaySeconds: -1.7 },
  { id: 2, cx: "352", cy: "246", delaySeconds: -3.1 },
  { id: 3, cx: "474", cy: "162", delaySeconds: -0.6 },
  { id: 4, cx: "561", cy: "232", delaySeconds: -4.4 },
  { id: 5, cx: "672", cy: "144", delaySeconds: -2.2 },
  { id: 6, cx: "788", cy: "218", delaySeconds: -5.3 },
  { id: 7, cx: "889", cy: "170", delaySeconds: -1.1 },
  { id: 8, cx: "1006", cy: "244", delaySeconds: -3.8 },
  { id: 9, cx: "1118", cy: "192", delaySeconds: -6.1 },
  { id: 10, cx: "160", cy: "268", delaySeconds: -4.9 },
  { id: 11, cx: "944", cy: "282", delaySeconds: -2.7 },
];

const FLASH_CYCLE_SECONDS = 7;

/** One trip of the wave round the ground, including the lull before it comes back. */
const WAVE_CYCLE_SECONDS = 12;

export function ChampionsLeagueBackground(): JSX.Element {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: -1,
        background: "var(--theme-background)",
      }}
    >
      <style>{`
        @keyframes clWaveSweep {
          0% { transform: translateX(-760px); }
          58%, 100% { transform: translateX(1360px); }
        }
        @keyframes clFlashPop {
          0%, 92% { opacity: 0; }
          94% { opacity: 1; }
          100% { opacity: 0; }
        }
        @keyframes clHazeBreathe {
          0%, 100% { opacity: 0.5; }
          44% { opacity: 0.78; }
          71% { opacity: 0.44; }
        }
      `}</style>

      <svg
        viewBox={VIEW_BOX}
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          {/* One dot per spectator, tiled. */}
          <pattern id="cl-crowd" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1.6" cy="1.6" r="0.85" fill="var(--theme-ink-muted)" />
            <circle cx="4.6" cy="4.6" r="0.85" fill="var(--theme-ink-muted)" />
          </pattern>

          {/* The same dots as a mask, so the wave lights spectators rather than a band of the stand. */}
          <pattern id="cl-crowd-mask" width="6" height="6" patternUnits="userSpaceOnUse">
            <circle cx="1.6" cy="1.6" r="1.25" fill="#fff" />
            <circle cx="4.6" cy="4.6" r="1.25" fill="#fff" />
          </pattern>
          <mask id="cl-wave-mask">
            <path d={STAND_PATH} fill="url(#cl-crowd-mask)" />
          </mask>

          {/* The wave's own profile: bright at its crest, falling away on both sides. */}
          <linearGradient id="cl-wave" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--theme-accent)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--theme-accent)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--theme-accent)" stopOpacity="0" />
          </linearGradient>

          {/* Beams fall off with distance from the lamp, not evenly down their length. */}
          <linearGradient id="cl-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--theme-accent)" stopOpacity="0.3" />
            <stop offset="38%" stopColor="var(--theme-accent)" stopOpacity="0.09" />
            <stop offset="100%" stopColor="var(--theme-accent)" stopOpacity="0" />
          </linearGradient>

          {/*
            Light in air has no edge. Without this the beams are four
            flat triangles with a crease down each side, which reads as
            graphics laid over the page rather than as haze in it.
          */}
          <filter id="cl-haze" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="16" />
          </filter>

          <radialGradient id="cl-lamp">
            <stop offset="0%" stopColor="var(--theme-accent)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--theme-accent)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Pitch: alternate bands only, over the darker grass beneath. */}
        <rect
          x="0"
          y={HORIZON_Y}
          width="1200"
          height="400"
          fill="var(--theme-surface)"
          opacity="0.32"
        />
        <g fill="var(--theme-ink)" opacity="0.07">
          {PITCH_BANDS.map((top, index) =>
            index % MOWN_BAND_STRIDE === 0 ? null : (
              <rect
                key={top}
                x="0"
                y={top}
                width="1200"
                height={`${Number(PITCH_BANDS[index - 1]) - Number(top)}`}
              />
            ),
          )}
        </g>

        {/* Markings. */}
        <g stroke="var(--theme-ink)" strokeOpacity="0.11" strokeWidth="2" fill="none">
          <line x1="0" y1={HALFWAY_Y} x2="1200" y2={HALFWAY_Y} />
          <ellipse
            cx={CENTRE_CIRCLE.cx}
            cy={CENTRE_CIRCLE.cy}
            rx={CENTRE_CIRCLE.rx}
            ry={CENTRE_CIRCLE.ry}
          />
          <line x1="0" y1={FAR_TOUCHLINE_Y} x2="1200" y2={FAR_TOUCHLINE_Y} />
        </g>

        {/* The bowl of crowd. */}
        <path d={STAND_PATH} fill="var(--theme-surface)" opacity="0.45" />
        <path d={STAND_PATH} fill="url(#cl-crowd)" opacity="0.26" />

        {/* The wave, going round. */}
        <g mask="url(#cl-wave-mask)">
          <rect
            x="-380"
            y="90"
            width="760"
            height="220"
            fill="url(#cl-wave)"
            style={{
              animation: `clWaveSweep ${WAVE_CYCLE_SECONDS}s ease-in-out infinite`,
            }}
          />
        </g>

        {/* Camera flashes. */}
        <g fill="var(--theme-ink)">
          {FLASHES.map((flash) => (
            <circle
              key={flash.id}
              cx={flash.cx}
              cy={flash.cy}
              r="2.4"
              style={{
                animation: `clFlashPop ${FLASH_CYCLE_SECONDS}s linear infinite`,
                animationDelay: `${flash.delaySeconds}s`,
              }}
            />
          ))}
        </g>

        {/* Hoardings along the touchline. */}
        <rect
          x="0"
          y={HOARDING_Y}
          width="1200"
          height={HOARDING_HEIGHT}
          fill="var(--theme-accent)"
          opacity="0.11"
        />

        {/* Floodlights, over everything — a beam is in the air between us and the ground. */}
        {FLOODLIGHTS.map((light) => (
          <g
            key={light.id}
            style={{
              animation: `clHazeBreathe ${HAZE_CYCLE_SECONDS}s ease-in-out infinite`,
              animationDelay: `${light.hazeDelaySeconds}s`,
            }}
          >
            <path
              d={
                `M ${light.x - BEAM_HEAD_HALF_WIDTH} ${PYLON_HEAD_Y} ` +
                `L ${light.x + BEAM_HEAD_HALF_WIDTH} ${PYLON_HEAD_Y} ` +
                `L ${light.x + BEAM_FOOT_HALF_WIDTH} 700 ` +
                `L ${light.x - BEAM_FOOT_HALF_WIDTH} 700 Z`
              }
              fill="url(#cl-beam)"
              filter="url(#cl-haze)"
            />
            <circle cx={light.x} cy={PYLON_HEAD_Y} r="62" fill="url(#cl-lamp)" />
            <rect
              x={light.x - BEAM_HEAD_HALF_WIDTH}
              y={PYLON_HEAD_Y - PYLON_LAMP_HALF_HEIGHT}
              width={BEAM_HEAD_HALF_WIDTH + BEAM_HEAD_HALF_WIDTH}
              height={PYLON_LAMP_HALF_HEIGHT + PYLON_LAMP_HALF_HEIGHT}
              rx="4"
              fill="var(--theme-accent)"
              opacity="0.45"
            />
          </g>
        ))}
      </svg>

      {/* Night air over the whole ground, so the corners fall away from the lit middle. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 72% at 50% 38%, transparent 12%, var(--theme-background) 96%)",
        }}
      />
    </div>
  );
}
