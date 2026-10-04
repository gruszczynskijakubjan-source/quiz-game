import type {
  GuessTheMusicAnswerKey,
  GuessTheMusicModeConfig,
  MusicPlayOn,
  Question,
} from "@quiz-game/contracts";
import { DurationStepper } from "../../shared/ui/DurationStepper.js";
import { SegmentedControl } from "../../shared/ui/SegmentedControl.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const MS_PER_SECOND = 1000;
const MIN_CLIP_SECONDS = 5;
const MAX_CLIP_SECONDS = 120;
const CLIP_STEP_SECONDS = 5;

/** Authors a "guess-the-music" round's rules: how long each fragment plays, and on whose device. */
export function MusicRoundSettingsEditor({
  modeConfig,
  onChange,
}: {
  readonly modeConfig: GuessTheMusicModeConfig;
  readonly onChange: (next: GuessTheMusicModeConfig) => void;
}): JSX.Element {
  const { t } = useTranslation();

  return (
    <div className="surface" style={{ padding: "1rem", display: "grid", gap: "1rem" }}>
      <DurationStepper
        label={t("musicRoundSettings.clipDuration")}
        value={Math.round(modeConfig.clipDurationMs / MS_PER_SECOND)}
        min={MIN_CLIP_SECONDS}
        max={MAX_CLIP_SECONDS}
        step={CLIP_STEP_SECONDS}
        unit="s"
        onChange={(seconds) => onChange({ ...modeConfig, clipDurationMs: seconds * MS_PER_SECOND })}
      />
      <SegmentedControl<MusicPlayOn>
        label={t("musicRoundSettings.playOn")}
        value={modeConfig.playOn}
        options={[
          { value: "moderator", label: t("musicRoundSettings.playOnModerator") },
          { value: "everyone", label: t("musicRoundSettings.playOnEveryone") },
        ]}
        onChange={(playOn) => onChange({ ...modeConfig, playOn })}
      />
    </div>
  );
}

const fieldStyle = {
  padding: "0.5rem 0.7rem",
  borderRadius: "8px",
  border: "1px solid var(--theme-ink-muted)",
  background: "transparent",
  color: "var(--theme-ink)",
} as const;

/** Authors a single "guess-the-music" Question: where the recording lives, where the fragment starts, and the answer. */
export function MusicQuestionEditor({
  question,
  onChange,
  onRemove,
}: {
  readonly question: Question;
  readonly onChange: (next: Question) => void;
  readonly onRemove: () => void;
}): JSX.Element {
  const answerKey = question.answerKey as GuessTheMusicAnswerKey;
  const { t } = useTranslation();

  function update(patch: Partial<GuessTheMusicAnswerKey>): void {
    onChange({ ...question, answerKey: { ...answerKey, ...patch } });
  }

  const hasUrl = /^https?:\/\/.+\..+/.test(answerKey.audioUrl);

  return (
    <div className="surface" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <input
          className="ui-field"
          value={answerKey.audioUrl}
          onChange={(event) => update({ audioUrl: event.target.value })}
          placeholder={t("musicQuestionEditor.audioUrlPlaceholder")}
          style={{ ...fieldStyle, flex: 1 }}
        />
        <button
          type="button"
          onClick={onRemove}
          style={{
            background: "none",
            border: "none",
            color: "var(--theme-ink-muted)",
            cursor: "pointer",
          }}
        >
          {t("questionEditor.remove")}
        </button>
      </div>

      {hasUrl && (
        <audio controls preload="none" src={answerKey.audioUrl} style={{ width: "100%" }} />
      )}

      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        <label style={{ display: "grid", gap: "0.25rem", flex: "0 0 9rem" }}>
          <span className="text-mono" style={{ fontSize: "0.7rem" }}>
            {t("musicQuestionEditor.startSeconds")}
          </span>
          <input
            className="ui-field"
            type="number"
            min={0}
            value={answerKey.startSeconds}
            onChange={(event) => {
              const seconds = Number(event.target.value);
              if (!Number.isNaN(seconds) && seconds >= 0) {
                update({ startSeconds: seconds });
              }
            }}
            style={fieldStyle}
          />
        </label>
        <label style={{ display: "grid", gap: "0.25rem", flex: "1 1 12rem" }}>
          <span className="text-mono" style={{ fontSize: "0.7rem" }}>
            {t("musicQuestionEditor.answer")}
          </span>
          <input
            className="ui-field"
            value={answerKey.answer}
            onChange={(event) => update({ answer: event.target.value })}
            placeholder={t("musicQuestionEditor.answerPlaceholder")}
            style={fieldStyle}
          />
        </label>
      </div>
    </div>
  );
}
