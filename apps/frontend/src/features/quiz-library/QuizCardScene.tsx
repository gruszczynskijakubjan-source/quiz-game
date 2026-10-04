import { astraSignalTheme } from "@quiz-game/contracts";
import { ThemeScene } from "../../theme/theme-provider.js";
import { FAMILIADA_STAGE_THEME_ID } from "../game/modes/familiada/familiada-stage-theme.js";

/**
 * The animation that plays behind a quiz card while it is hovered: the
 * theme's own full-screen scene where it has one, shrunk into the card by
 * ThemeScope. Astra Signal has no page scene and Familiada brings its set
 * instead of one, so both get a small scene of their own here, in their
 * theme's colours, so no card is left without one.
 */
export function QuizCardScene({ themeId }: { readonly themeId: string }): JSX.Element | null {
  if (themeId === astraSignalTheme.id) {
    return <AstraSignalPreview />;
  }

  if (themeId === FAMILIADA_STAGE_THEME_ID) {
    return <FamiliadaPreview />;
  }

  return <ThemeScene themeId={themeId} />;
}

/** Rings in flight at once, a second apart, so a new one leaves as the oldest fades. */
const PULSE_RING_COUNT = 3;

/** A radar sweep and outgoing pulses — the "signal" in Astra Signal. */
function AstraSignalPreview(): JSX.Element {
  return (
    <div style={{ position: "absolute", inset: 0, background: "var(--theme-background)" }}>
      <style>{`
        @keyframes qcAstraPulse {
          from { transform: translate(-50%, -50%) scale(0.2); opacity: 0.8; }
          to { transform: translate(-50%, -50%) scale(1.6); opacity: 0; }
        }
        @keyframes qcAstraSweep {
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
      `}</style>
      {Array.from({ length: PULSE_RING_COUNT }, (_unused, ring) => (
        <span
          key={ring}
          style={{
            position: "absolute",
            left: "78%",
            top: "35%",
            width: "14rem",
            height: "14rem",
            borderRadius: "50%",
            border: "1.5px solid var(--theme-accent)",
            animation: "qcAstraPulse 3s ease-out infinite",
            animationDelay: `${-ring}s`,
          }}
        />
      ))}
      <span
        style={{
          position: "absolute",
          left: "78%",
          top: "35%",
          width: "18rem",
          height: "18rem",
          borderRadius: "50%",
          background:
            "conic-gradient(from 0deg, color-mix(in srgb, var(--theme-accent) 45%, transparent), transparent 18%)",
          animation: "qcAstraSweep 4s linear infinite",
        }}
      />
    </div>
  );
}

/** The board's amber dot grid, with a row lighting up as answers turn over. */
function FamiliadaPreview(): JSX.Element {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#0a0805",
        backgroundImage:
          "radial-gradient(circle, color-mix(in srgb, var(--theme-accent) 22%, transparent) 0 38%, transparent 42%)",
        backgroundSize: "6px 6px",
      }}
    >
      <style>{`
        @keyframes qcFamiliadaRow {
          0%, 100% { top: 10%; }
          50% { top: 70%; }
        }
      `}</style>
      <span
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          height: "22%",
          backgroundImage: "radial-gradient(circle, var(--theme-accent) 0 38%, transparent 42%)",
          backgroundSize: "6px 6px",
          filter: "drop-shadow(0 0 4px var(--theme-accent))",
          animation: "qcFamiliadaRow 2.4s steps(6) infinite",
        }}
      />
    </div>
  );
}
