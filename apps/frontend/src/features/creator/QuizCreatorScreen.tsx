import { useState } from "react";
import {
  CLASSIC_QUIZ_GAME_MODE_ID,
  GUESS_THE_PICTURE_GAME_MODE_ID,
  GUESS_THE_MUSIC_GAME_MODE_ID,
  astraSignalTheme,
  classicQuizModeConfigSchema,
  guessThePictureModeConfigSchema,
  guessTheMusicModeConfigSchema,
  type ClassicQuizModeConfig,
  type GuessThePictureModeConfig,
  type GuessTheMusicModeConfig,
  type Question,
  type Round,
  type Theme,
} from "@quiz-game/contracts";
import { ThemeScope } from "../../theme/theme-provider.js";
import { ThemeEditorForm } from "./ThemeEditorForm.js";
import { ClassicQuizQuestionEditor } from "./ClassicQuizQuestionEditor.js";
import { RoundSettingsEditor } from "./RoundSettingsEditor.js";
import { PictureQuestionEditor } from "./PictureQuestionEditor.js";
import { PictureRoundSettingsEditor } from "./PictureRoundSettingsEditor.js";
import { MusicQuestionEditor, MusicRoundSettingsEditor } from "./MusicRoundEditors.js";
import { PrimaryButton } from "../../shared/ui/PrimaryButton.js";
import { exportQuizFile } from "./export-quiz-file.js";
import { useTranslation } from "../../i18n/i18n-context.js";

const FIRST_ROUND_ORDER_INDEX = 0;
const PICTURE_QUESTION_PROMPT = "Guess the picture";
const MUSIC_QUESTION_PROMPT = "Guess the music";

function createBlankQuestion(orderIndex: number): Question {
  return {
    id: crypto.randomUUID(),
    orderIndex,
    prompt: "",
    answerKey: { options: ["", ""], correctOptionIndex: 0 },
  };
}

function createBlankPictureQuestion(orderIndex: number): Question {
  return {
    id: crypto.randomUUID(),
    orderIndex,
    prompt: PICTURE_QUESTION_PROMPT,
    answerKey: { imageUrl: "https://", answer: "" },
  };
}

function createBlankMusicQuestion(orderIndex: number): Question {
  return {
    id: crypto.randomUUID(),
    orderIndex,
    prompt: MUSIC_QUESTION_PROMPT,
    answerKey: { audioUrl: "https://", startSeconds: 0, answer: "" },
  };
}

function createBlankRound(): Round {
  return {
    id: crypto.randomUUID(),
    gameModeId: CLASSIC_QUIZ_GAME_MODE_ID,
    orderIndex: FIRST_ROUND_ORDER_INDEX,
    modeConfig: classicQuizModeConfigSchema.parse({}),
    questions: [createBlankQuestion(FIRST_ROUND_ORDER_INDEX)],
  };
}

function createBlankPictureRound(): Round {
  return {
    id: crypto.randomUUID(),
    gameModeId: GUESS_THE_PICTURE_GAME_MODE_ID,
    orderIndex: FIRST_ROUND_ORDER_INDEX,
    modeConfig: guessThePictureModeConfigSchema.parse({}),
    questions: [createBlankPictureQuestion(FIRST_ROUND_ORDER_INDEX)],
  };
}

function createBlankMusicRound(): Round {
  return {
    id: crypto.randomUUID(),
    gameModeId: GUESS_THE_MUSIC_GAME_MODE_ID,
    orderIndex: FIRST_ROUND_ORDER_INDEX,
    modeConfig: guessTheMusicModeConfigSchema.parse({}),
    questions: [createBlankMusicQuestion(FIRST_ROUND_ORDER_INDEX)],
  };
}

function createBlankRoundFor(gameModeId: string): Round {
  if (gameModeId === GUESS_THE_PICTURE_GAME_MODE_ID) {
    return createBlankPictureRound();
  }
  return gameModeId === GUESS_THE_MUSIC_GAME_MODE_ID ? createBlankMusicRound() : createBlankRound();
}

function createBlankQuestionFor(gameModeId: string, orderIndex: number): Question {
  if (gameModeId === GUESS_THE_PICTURE_GAME_MODE_ID) {
    return createBlankPictureQuestion(orderIndex);
  }
  return gameModeId === GUESS_THE_MUSIC_GAME_MODE_ID
    ? createBlankMusicQuestion(orderIndex)
    : createBlankQuestion(orderIndex);
}

/**
 * The quiz creator from docs/00-assumptions.md §3.7: authors a quiz's
 * content and its theme side by side, with a live preview, and exports both
 * as one file via export-quiz-file.ts (docs/21-quiz-versioning.md).
 *
 * Title and the (single, for now) round are kept as separate state slices
 * rather than nested inside one Quiz object — indexing into `quiz.rounds[0]`
 * on every update left TypeScript unable to narrow the result to non-`undefined`
 * inside the nested update handlers below, since control-flow narrowing does
 * not carry across function boundaries. A full Quiz is assembled only at
 * export time, in handleExport.
 */
export function QuizCreatorScreen(): JSX.Element {
  const [quizId] = useState(() => crypto.randomUUID());
  const [title, setTitle] = useState("");
  const [round, setRound] = useState<Round>(createBlankRound);
  const [theme, setTheme] = useState<Theme>(astraSignalTheme);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const { t } = useTranslation();

  function updateTitle(nextTitle: string): void {
    setTitle(nextTitle);
    if (titleError !== null && nextTitle.trim().length > 0) {
      setTitleError(null);
    }
  }

  const isPictureRound = round.gameModeId === GUESS_THE_PICTURE_GAME_MODE_ID;
  const isMusicRound = round.gameModeId === GUESS_THE_MUSIC_GAME_MODE_ID;

  function updateQuestion(index: number, next: Question): void {
    const questions = round.questions.map((question, questionIndex) =>
      questionIndex === index ? next : question,
    );
    setRound({ ...round, questions });
  }

  function addQuestion(): void {
    const nextQuestion = createBlankQuestionFor(round.gameModeId, round.questions.length);
    setRound({ ...round, questions: [...round.questions, nextQuestion] });
  }

  function removeQuestion(index: number): void {
    if (round.questions.length <= 1) {
      return;
    }
    setRound({
      ...round,
      questions: round.questions.filter((_, questionIndex) => questionIndex !== index),
    });
  }

  function updateModeConfig(
    modeConfig: ClassicQuizModeConfig | GuessThePictureModeConfig | GuessTheMusicModeConfig,
  ): void {
    setRound({ ...round, modeConfig });
  }

  function changeRoundMode(gameModeId: string): void {
    setRound(createBlankRoundFor(gameModeId));
  }

  function handleExport(): void {
    if (title.trim().length === 0) {
      setTitleError(t("creator.titleError"));
      setExportMessage(null);
      return;
    }

    const result = exportQuizFile({ id: quizId, title, rounds: [round] }, theme);
    setExportMessage(
      result.outcome === "downloaded" ? t("creator.exportDownloaded") : result.issues.join("; "),
    );
  }

  return (
    <ThemeScope theme={theme} style={{ minHeight: "100%" }}>
      <div
        style={{
          maxWidth: "48rem",
          margin: "0 auto",
          padding: "2rem",
          display: "grid",
          gap: "2rem",
        }}
      >
        <section style={{ display: "grid", gap: "0.75rem" }}>
          <h1 className="text-display" style={{ fontSize: "1.5rem", margin: 0 }}>
            {t("creator.title")}
          </h1>
          <input
            value={title}
            onChange={(event) => updateTitle(event.target.value)}
            placeholder={t("creator.titlePlaceholder")}
            style={{
              padding: "0.6rem 0.8rem",
              borderRadius: "8px",
              border: "1px solid var(--theme-ink-muted)",
              background: "transparent",
              color: "var(--theme-ink)",
            }}
          />
          {titleError !== null && (
            <p style={{ color: "#e2504f", fontSize: "0.8rem", margin: 0 }}>{titleError}</p>
          )}
        </section>

        <section style={{ display: "grid", gap: "0.75rem" }}>
          <h2 className="text-mono" style={{ fontSize: "0.85rem", margin: 0 }}>
            {t("creator.round1")}
          </h2>

          <label style={{ display: "grid", gap: "0.35rem" }}>
            <span className="text-mono" style={{ fontSize: "0.75rem" }}>
              {t("creator.roundMode")}
            </span>
            <select
              value={round.gameModeId}
              onChange={(event) => changeRoundMode(event.target.value)}
              style={{
                padding: "0.55rem 0.7rem",
                borderRadius: "8px",
                border: "1px solid var(--theme-ink-muted)",
                background: "transparent",
                color: "var(--theme-ink)",
              }}
            >
              <option value={CLASSIC_QUIZ_GAME_MODE_ID}>{t("creator.roundModeClassicQuiz")}</option>
              <option value={GUESS_THE_PICTURE_GAME_MODE_ID}>
                {t("creator.roundModeGuessThePicture")}
              </option>
              <option value={GUESS_THE_MUSIC_GAME_MODE_ID}>
                {t("creator.roundModeGuessTheMusic")}
              </option>
            </select>
          </label>

          {isMusicRound && (
            <MusicRoundSettingsEditor
              modeConfig={round.modeConfig as GuessTheMusicModeConfig}
              onChange={updateModeConfig}
            />
          )}
          {isMusicRound ? null : isPictureRound ? (
            <PictureRoundSettingsEditor
              modeConfig={round.modeConfig as GuessThePictureModeConfig}
              onChange={updateModeConfig}
            />
          ) : (
            <RoundSettingsEditor
              modeConfig={round.modeConfig as ClassicQuizModeConfig}
              onChange={updateModeConfig}
            />
          )}

          {round.questions.map((question, index) =>
            isMusicRound ? (
              <MusicQuestionEditor
                key={question.id}
                question={question}
                onChange={(next) => updateQuestion(index, next)}
                onRemove={() => removeQuestion(index)}
              />
            ) : isPictureRound ? (
              <PictureQuestionEditor
                key={question.id}
                question={question}
                onChange={(next) => updateQuestion(index, next)}
                onRemove={() => removeQuestion(index)}
              />
            ) : (
              <ClassicQuizQuestionEditor
                key={question.id}
                question={question}
                onChange={(next) => updateQuestion(index, next)}
                onRemove={() => removeQuestion(index)}
              />
            ),
          )}
          <PrimaryButton onClick={addQuestion}>{t("creator.addQuestion")}</PrimaryButton>
        </section>

        <section style={{ display: "grid", gap: "0.75rem" }}>
          <h2 className="text-mono" style={{ fontSize: "0.85rem", margin: 0 }}>
            {t("creator.theme")}
          </h2>
          <ThemeEditorForm theme={theme} onChange={setTheme} />
        </section>

        <section style={{ display: "grid", gap: "0.5rem" }}>
          <PrimaryButton onClick={handleExport}>{t("creator.exportFile")}</PrimaryButton>
          {exportMessage !== null && (
            <p className="text-muted" style={{ fontSize: "0.8rem", margin: 0 }}>
              {exportMessage}
            </p>
          )}
        </section>
      </div>
    </ThemeScope>
  );
}
