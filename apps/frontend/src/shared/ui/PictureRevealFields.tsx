import type { RevealMode } from "@quiz-game/contracts";
import { useTranslation } from "../../i18n/i18n-context.js";
import { DurationStepper } from "./DurationStepper.js";
import { SegmentedControl } from "./SegmentedControl.js";

const MAX_PERCENT = 100;
const PERCENT_STEP = 5;

/**
 * How a picture round reveals: on a timer or click by click, with the one
 * number that matters for each. Shared by the Test screen and the
 * moderator's live settings panel so both look and behave the same; each
 * mode's number is greyed out while the other mode is chosen rather than
 * hidden, so switching back and forth does not make the layout jump.
 */
export function PictureRevealFields({
  revealMode,
  onRevealModeChange,
  durationSeconds,
  onDurationSecondsChange,
  stepPercent,
  onStepPercentChange,
}: {
  readonly revealMode: RevealMode;
  readonly onRevealModeChange: (mode: RevealMode) => void;
  readonly durationSeconds: number;
  readonly onDurationSecondsChange: (seconds: number) => void;
  readonly stepPercent: number;
  readonly onStepPercentChange: (percent: number) => void;
}): JSX.Element {
  const { t } = useTranslation();

  return (
    <div style={{ display: "grid", gap: "0.9rem" }}>
      <SegmentedControl
        label={t("pictureRevealSettings.modeLabel")}
        value={revealMode}
        onChange={onRevealModeChange}
        options={[
          { value: "moderator", label: t("pictureRevealSettings.modeModerator") },
          { value: "timer", label: t("pictureRevealSettings.modeTimer") },
        ]}
      />
      <div style={{ display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
        <DurationStepper
          label={t("pictureRevealSettings.step")}
          value={stepPercent}
          onChange={onStepPercentChange}
          disabled={revealMode !== "moderator"}
          max={MAX_PERCENT}
          step={PERCENT_STEP}
          unit="%"
        />
        <DurationStepper
          label={t("pictureRevealSettings.duration")}
          value={durationSeconds}
          onChange={onDurationSecondsChange}
          disabled={revealMode !== "timer"}
        />
      </div>
    </div>
  );
}
