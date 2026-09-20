/**
 * An old-map backdrop for the Chronicle theme: the page is a sheet of
 * aged vellum with a chart drawn on it — coastline, graticule, rhumb
 * lines off a compass rose — and the kingdom borders inked across it keep
 * being redrawn, one settlement changing hands after another. Rendered
 * behind the whole page, independent of whatever screen is showing.
 *
 * Chronicle is the one *light* theme, so this can't borrow the approach
 * the other scenes take: a dark photographic room would fight parchment
 * and dark-brown ink. Making the page itself the artefact is what suits
 * them, and a chart of shifting borders is what suits a theme whose
 * mockup name was "Kroniki Królestw".
 *
 * The map is inline SVG rather than a data URI precisely so its ink can
 * be `var(--theme-ink)` and recolour with the theme; a data URI can't
 * read a CSS variable. Every layer stays a low-opacity wash — the page's
 * own text sits directly on this in places, with no card behind it.
 *
 * The borders change by cross-fading between three hand-drawn
 * configurations of the same frontier rather than by morphing path data:
 * animating `d` only works in Blink, and three states read as a history
 * of the map anyway, which a continuous morph wouldn't.
 */

// --- Parchment -----------------------------------------------------------

/**
 * Anisotropic fractal noise — a low horizontal frequency against a high
 * vertical one — which reads as the long fibres in a sheet of vellum
 * rather than as even film grain.
 */
const PARCHMENT_FIBRE_IMAGE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.035 0.5' numOctaves='4'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23p)'/%3E%3C/svg%3E\")";
const PARCHMENT_FIBRE_OPACITY = 0.08;

/** Uneven tanning: broad, very faint washes so the sheet is never one flat colour. */
const PARCHMENT_TANNING =
  "radial-gradient(ellipse 45% 38% at 18% 22%, var(--theme-ink-muted) 0%, transparent 70%), " +
  "radial-gradient(ellipse 52% 44% at 82% 68%, var(--theme-ink-muted) 0%, transparent 72%), " +
  "radial-gradient(ellipse 38% 30% at 62% 12%, var(--theme-ink-muted) 0%, transparent 68%)";
const PARCHMENT_TANNING_OPACITY = 0.07;

interface Stain {
  readonly id: number;
  readonly leftPercent: number;
  readonly topPercent: number;
  readonly widthVmin: number;
  readonly heightVmin: number;
  readonly opacity: number;
}

/** Foxing — the rust-coloured blooms old paper develops, heaviest at the margins where damp crept in. */
const FOXING_STAINS: ReadonlyArray<Stain> = [
  { id: 0, leftPercent: 6, topPercent: 14, widthVmin: 16, heightVmin: 11, opacity: 0.06 },
  { id: 1, leftPercent: 88, topPercent: 26, widthVmin: 12, heightVmin: 15, opacity: 0.05 },
  { id: 2, leftPercent: 13, topPercent: 74, widthVmin: 19, heightVmin: 12, opacity: 0.05 },
  { id: 3, leftPercent: 79, topPercent: 82, widthVmin: 14, heightVmin: 10, opacity: 0.05 },
  { id: 4, leftPercent: 46, topPercent: 93, widthVmin: 22, heightVmin: 9, opacity: 0.04 },
];

// --- The chart -----------------------------------------------------------

const MAP_VIEW_BOX = "0 0 1200 700";

/**
 * One landmass filling most of the sheet, so the frontier below has
 * somewhere to run. Bitten into by bays and carrying a couple of
 * peninsulas — a smooth outline reads as a blot rather than as a coast.
 */
const COASTLINE_PATH =
  "M 140 470 C 168 442, 206 452, 226 428 C 246 404, 214 384, 238 366 " +
  "C 262 348, 288 372, 300 348 C 312 324, 284 306, 312 282 " +
  "C 344 254, 396 268, 428 246 C 452 230, 444 206, 470 200 " +
  "C 496 194, 506 218, 534 212 C 566 205, 574 170, 612 172 " +
  "C 650 174, 662 204, 694 212 C 718 218, 726 196, 748 200 " +
  "C 776 205, 786 228, 818 224 C 852 220, 864 194, 898 208 " +
  "C 932 222, 934 262, 968 282 C 996 298, 1030 288, 1048 306 " +
  "C 1068 326, 1046 350, 1068 366 C 1094 385, 1122 372, 1124 398 " +
  "C 1126 428, 1084 430, 1074 456 C 1064 482, 1088 504, 1060 516 " +
  "C 1030 529, 1010 502, 982 512 C 950 524, 956 552, 920 552 " +
  "C 884 552, 878 528, 846 532 C 812 536, 806 566, 770 566 " +
  "C 734 566, 728 540, 694 546 C 664 551, 668 582, 634 584 " +
  "C 598 586, 592 556, 558 552 C 522 548, 508 574, 476 568 " +
  "C 446 562, 452 534, 420 532 C 386 530, 376 558, 342 550 " +
  "C 310 543, 316 516, 286 508 C 252 499, 232 522, 202 510 " +
  "C 172 498, 166 484, 140 470 Z";

/** Offshore islands — a chart with nothing in its water looks unfinished. */
const ISLAND_PATHS: ReadonlyArray<string> = [
  "M 108 236 C 128 222, 156 228, 160 246 C 164 264, 140 276, 120 268 C 102 261, 96 245, 108 236 Z",
  "M 186 604 C 202 594, 222 600, 224 614 C 226 628, 206 636, 192 630 C 180 624, 176 611, 186 604 Z",
  "M 1044 154 C 1058 144, 1076 150, 1076 162 C 1076 175, 1058 181, 1046 174 C 1036 168, 1035 160, 1044 154 Z",
];

/**
 * Sea lines: the engraver's habit of ruling the water in close parallels
 * that follow the coast. Straight ones read as a ledger, so these are
 * drawn with the same swell as the shore they sit off.
 */
const SEA_LINE_PATHS: ReadonlyArray<string> = [
  "M 30 392 C 90 370, 140 396, 196 372 C 250 348, 286 300, 330 292",
  "M 24 424 C 88 402, 142 430, 200 404 C 256 378, 292 328, 338 318",
  "M 640 646 C 706 622, 768 648, 830 620 C 892 592, 940 598, 1000 576",
  "M 654 676 C 720 652, 782 678, 844 650 C 906 622, 954 628, 1014 606",
];

/** Meridians and parallels, ruled under everything else. */
const GRATICULE_X: ReadonlyArray<string> = ["100", "300", "500", "700", "900", "1100"];
const GRATICULE_Y: ReadonlyArray<string> = ["90", "230", "370", "510", "650"];

/** Rhumb lines fanning off the rose, the way a portolan chart is ruled. */
const RHUMB_ANGLES: ReadonlyArray<string> = [
  "0",
  "22.5",
  "45",
  "67.5",
  "90",
  "112.5",
  "135",
  "157.5",
];
const ROSE_X = "980";
const ROSE_Y = "180";

interface Border {
  /** Deliberately overshoots the coast; the land clip trims it to the shore. */
  readonly d: string;
  /** Chain-dot, long-dash, fine-dash — a cartographer distinguishes kinds of border this way. */
  readonly dash: string;
}

interface Frontier {
  readonly id: number;
  readonly borders: ReadonlyArray<Border>;
  readonly holds: ReadonlyArray<{ readonly cx: string; readonly cy: string }>;
}

/**
 * Three partitions of the same land, not one line nudged three times —
 * a realm split down its length, then across it with an enclave carved
 * out of the north, then quartered from a single seat in the middle. The
 * borders read as a history because each one is a different settlement
 * of the same ground.
 *
 * Every path is drawn running off into the sea and then clipped to the
 * coastline, which is what puts each border's ends exactly on the shore —
 * placing them by hand never quite lands on a curve.
 */
const FRONTIERS: ReadonlyArray<Frontier> = [
  {
    id: 0,
    borders: [
      {
        d: "M 552 140 C 580 230, 518 292, 548 362 C 576 428, 510 472, 534 542 C 548 584, 540 620, 534 660",
        dash: "14 6 2 6",
      },
      {
        d: "M 548 362 C 642 344, 732 374, 814 350 C 902 324, 980 296, 1060 300 C 1120 303, 1170 300, 1220 296",
        dash: "10 5",
      },
    ],
    holds: [
      { cx: "352", cy: "420" },
      { cx: "776", cy: "268" },
      { cx: "860", cy: "452" },
    ],
  },
  {
    id: 1,
    borders: [
      {
        d: "M 60 424 C 220 386, 390 436, 548 404 C 706 372, 844 420, 1000 390 C 1100 371, 1160 382, 1240 374",
        dash: "14 6 2 6",
      },
      {
        d: "M 290 370 C 350 366, 386 404, 372 444 C 358 484, 290 500, 250 476 C 214 454, 236 376, 290 370 Z",
        dash: "6 5",
      },
    ],
    holds: [
      { cx: "296", cy: "432" },
      { cx: "758", cy: "246" },
      { cx: "880", cy: "486" },
    ],
  },
  {
    id: 2,
    borders: [
      {
        d: "M 360 430 C 342 350, 358 280, 336 160",
        dash: "14 6 2 6",
      },
      {
        d: "M 360 430 C 482 482, 602 522, 742 522 C 882 522, 984 498, 1108 508",
        dash: "14 6 2 6",
      },
      {
        d: "M 360 430 C 316 494, 280 542, 238 612",
        dash: "14 6 2 6",
      },
    ],
    holds: [
      { cx: "360", cy: "430" },
      { cx: "254", cy: "340" },
      { cx: "916", cy: "424" },
    ],
  },
];

/** One full turn through all three frontiers. */
const FRONTIER_CYCLE_SECONDS = 27;

// --- Candlelight ---------------------------------------------------------

const PAGE_FLICKER_SECONDS = 9;

export function ChronicleBackground(): JSX.Element {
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
        @keyframes chronicleFrontierPhase {
          0% { opacity: 0; }
          5% { opacity: 1; }
          28% { opacity: 1; }
          33% { opacity: 0; }
          100% { opacity: 0; }
        }
        @keyframes chronicleInkSettle {
          0%, 100% { stroke-dashoffset: 0; }
          50% { stroke-dashoffset: 14; }
        }
        @keyframes chroniclePageFlicker {
          0%, 100% { opacity: 0.1; }
          38% { opacity: 0.16; }
          61% { opacity: 0.08; }
          79% { opacity: 0.14; }
        }
      `}</style>

      {/* Uneven tanning across the sheet. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: PARCHMENT_TANNING,
          opacity: PARCHMENT_TANNING_OPACITY,
        }}
      />

      {/* Foxing blooms. */}
      {FOXING_STAINS.map((stain) => (
        <div
          key={stain.id}
          style={{
            position: "absolute",
            left: `${stain.leftPercent}%`,
            top: `${stain.topPercent}%`,
            width: `${stain.widthVmin}vmin`,
            height: `${stain.heightVmin}vmin`,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse at 45% 55%, var(--theme-ink-muted) 0%, transparent 65%)",
            opacity: stain.opacity,
            filter: "blur(6px)",
          }}
        />
      ))}

      {/* The chart. */}
      <svg
        viewBox={MAP_VIEW_BOX}
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
      >
        <defs>
          {/*
            The land itself, as a clip. Borders are drawn overshooting the
            water and trimmed against this, so every one of them ends on
            the coast instead of floating out to sea or stopping short.
          */}
          <clipPath id="chronicle-land">
            <path d={COASTLINE_PATH} />
            {ISLAND_PATHS.map((path) => (
              <path key={path} d={path} />
            ))}
          </clipPath>
        </defs>

        {/* Graticule. */}
        <g stroke="var(--theme-ink-muted)" strokeWidth="0.7" opacity="0.16">
          {GRATICULE_X.map((x) => (
            <line key={`mx-${x}`} x1={x} y1="0" x2={x} y2="700" />
          ))}
          {GRATICULE_Y.map((y) => (
            <line key={`my-${y}`} x1="0" y1={y} x2="1200" y2={y} />
          ))}
        </g>

        {/* Rhumb lines off the rose. */}
        <g stroke="var(--theme-ink-muted)" strokeWidth="0.6" opacity="0.12">
          {RHUMB_ANGLES.map((angle) => (
            <line
              key={`rhumb-${angle}`}
              x1="-200"
              y1={ROSE_Y}
              x2="1500"
              y2={ROSE_Y}
              transform={`rotate(${angle} ${ROSE_X} ${ROSE_Y})`}
            />
          ))}
        </g>

        {/* Sea lines off either shore. */}
        <g stroke="var(--theme-ink-muted)" strokeWidth="0.9" fill="none" opacity="0.2">
          {SEA_LINE_PATHS.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>

        {/* Landmass. */}
        <path
          d={COASTLINE_PATH}
          fill="var(--theme-ink-muted)"
          fillOpacity="0.07"
          stroke="var(--theme-ink)"
          strokeWidth="1.6"
          strokeOpacity="0.3"
        />

        {/* Islands. */}
        <g
          fill="var(--theme-ink-muted)"
          fillOpacity="0.07"
          stroke="var(--theme-ink)"
          strokeWidth="1.2"
          strokeOpacity="0.28"
        >
          {ISLAND_PATHS.map((path) => (
            <path key={path} d={path} />
          ))}
        </g>

        {/* The frontier, redrawn. */}
        {FRONTIERS.map((frontier, index) => (
          <g
            key={frontier.id}
            clipPath="url(#chronicle-land)"
            style={{
              animation: `chronicleFrontierPhase ${FRONTIER_CYCLE_SECONDS}s ease-in-out infinite`,
              animationDelay: `${-(index * FRONTIER_CYCLE_SECONDS) / FRONTIERS.length}s`,
            }}
          >
            {frontier.borders.map((border) => (
              <path
                key={border.d}
                d={border.d}
                fill="none"
                stroke="var(--theme-accent)"
                strokeWidth="1.7"
                strokeOpacity="0.46"
                strokeDasharray={border.dash}
                strokeLinecap="round"
                style={{
                  animation: `chronicleInkSettle ${FRONTIER_CYCLE_SECONDS}s linear infinite`,
                }}
              />
            ))}
            {frontier.holds.map((hold) => (
              <g key={`${hold.cx}-${hold.cy}`}>
                <circle
                  cx={hold.cx}
                  cy={hold.cy}
                  r="5"
                  fill="var(--theme-accent)"
                  fillOpacity="0.35"
                />
                <circle
                  cx={hold.cx}
                  cy={hold.cy}
                  r="10"
                  fill="none"
                  stroke="var(--theme-accent)"
                  strokeWidth="1"
                  strokeOpacity="0.25"
                />
              </g>
            ))}
          </g>
        ))}

        {/* Compass rose. */}
        <g transform={`translate(${ROSE_X} ${ROSE_Y})`} opacity="0.3">
          <circle r="52" fill="none" stroke="var(--theme-ink-muted)" strokeWidth="1" />
          <circle r="38" fill="none" stroke="var(--theme-ink-muted)" strokeWidth="0.7" />
          <path
            d="M0,-60 L11,-11 L60,0 L11,11 L0,60 L-11,11 L-60,0 L-11,-11 Z"
            fill="var(--theme-accent)"
            fillOpacity="0.4"
          />
          <path
            d="M0,-38 L7,-7 L38,0 L7,7 L0,38 L-7,7 L-38,0 L-7,-7 Z"
            fill="var(--theme-ink)"
            fillOpacity="0.3"
          />
        </g>
      </svg>

      {/* The fibres in the vellum. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: PARCHMENT_FIBRE_IMAGE,
          backgroundRepeat: "repeat",
          opacity: PARCHMENT_FIBRE_OPACITY,
          mixBlendMode: "multiply",
        }}
      />

      {/*
        Candlelight over the sheet. A light theme has no headroom to
        brighten into, so the flame is read through how much the page
        darkens rather than through any glow — and it gutters unevenly,
        because a flame's brightness doesn't ease in and out on a sine.
      */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 76% 72% at 42% 42%, transparent 40%, var(--theme-ink-muted) 112%)",
          animation: `chroniclePageFlicker ${PAGE_FLICKER_SECONDS}s ease-in-out infinite`,
        }}
      />
    </div>
  );
}
